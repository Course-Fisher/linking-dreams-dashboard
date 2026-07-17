import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { Button } from "#/components/ui/button";
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSlot,
} from "#/components/ui/input-otp";
import { Spinner } from "#/components/ui/spinner";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

const searchSchema = z.object({
	email: z.string().optional(),
	redirect: z.string().optional(),
});

export const Route = createFileRoute("/_auth/verify-email")({
	validateSearch: (search) => searchSchema.parse(search),
	component: VerifyEmailPage,
});

function VerifyEmailPage() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { email, redirect } = Route.useSearch();

	const [otp, setOtp] = useState("");
	const [isVerifying, setIsVerifying] = useState(false);
	const [isResending, setIsResending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	// Start on cooldown: an OTP was just sent by the signup/login flow that
	// routed the user here, so the first resend shouldn't be immediate.
	const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

	useEffect(() => {
		if (cooldown <= 0) return;
		const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
		return () => clearTimeout(timer);
	}, [cooldown]);

	const handleVerify = async (code: string) => {
		if (!email || isVerifying) return;

		setIsVerifying(true);
		setError(null);

		const { error: verifyError } = await authClient.emailOtp.verifyEmail({
			email,
			otp: code,
		});

		if (verifyError) {
			setError(verifyError.message ?? "That code is invalid or has expired.");
			setOtp("");
			setIsVerifying(false);
			return;
		}

		toast.success("Email verified — welcome aboard!");

		// autoSignInAfterVerification (backend) means a session already exists.
		// Resolve the destination here and go straight there — routing via /login
		// would briefly mount the sign-in form before it redirected, which read as
		// a flash of the login screen on the way to the dashboard. `isVerifying`
		// stays true so the button keeps its spinner until the route changes.
		let organizationKind: string | undefined;
		try {
			const organization = await queryClient.fetchQuery(
				getCurrentOrganizationOptions(),
			);
			organizationKind = organization?.kind;
		} catch {
			// No organization yet (e.g. a brand-new instructor mid-onboarding).
		}

		const destination =
			organizationKind === "platform"
				? (redirect ?? "/admin")
				: organizationKind === "instructor"
					? (redirect ?? "/instructor")
					: (redirect ?? "/onboarding");

		navigate({ to: destination, replace: true });
	};

	const handleResend = async () => {
		if (!email || cooldown > 0 || isResending) return;

		setIsResending(true);
		setError(null);

		const { error: resendError } =
			await authClient.emailOtp.sendVerificationOtp({
				email,
				type: "email-verification",
			});

		setIsResending(false);

		if (resendError) {
			setError(resendError.message ?? "Could not resend the code.");
			return;
		}

		toast.success("A fresh code is on its way.");
		setCooldown(RESEND_COOLDOWN_SECONDS);
	};

	if (!email) {
		return (
			<>
				<AuthFormHeader
					kicker="Verify your email"
					title="Missing email address"
					description="We couldn't tell which account to verify. Sign in or create an account to continue."
				/>
				<Button asChild variant="outline" className="w-full">
					<Link to="/login">Back to sign in</Link>
				</Button>
			</>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker="One last step"
				title="Verify your email"
				description={`Enter the 6-digit code we sent to ${email}.`}
			/>

			{error && <AuthErrorAlert title="Verification failed" message={error} />}

			<div className="flex flex-col items-center gap-6">
				<InputOTP
					maxLength={OTP_LENGTH}
					value={otp}
					onChange={setOtp}
					onComplete={handleVerify}
					disabled={isVerifying}
					containerClassName="justify-center"
					aria-label="Email verification code"
				>
					<InputOTPGroup>
						<InputOTPSlot index={0} className="size-11 text-base" />
						<InputOTPSlot index={1} className="size-11 text-base" />
						<InputOTPSlot index={2} className="size-11 text-base" />
						<InputOTPSlot index={3} className="size-11 text-base" />
						<InputOTPSlot index={4} className="size-11 text-base" />
						<InputOTPSlot index={5} className="size-11 text-base" />
					</InputOTPGroup>
				</InputOTP>

				<Button
					type="button"
					className="w-full"
					disabled={otp.length !== OTP_LENGTH || isVerifying}
					onClick={() => handleVerify(otp)}
				>
					{isVerifying && <Spinner />}
					{isVerifying ? "Verifying…" : "Verify email"}
				</Button>
			</div>

			<p className="mt-6 text-center text-sm text-muted-foreground">
				Didn't get a code?{" "}
				<button
					type="button"
					onClick={handleResend}
					disabled={cooldown > 0 || isResending}
					className="font-medium text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
				>
					{cooldown > 0
						? `Resend in ${cooldown}s`
						: isResending
							? "Sending…"
							: "Resend code"}
				</button>
			</p>

			<p className="mt-2 text-center text-sm text-muted-foreground">
				<Link
					to="/login"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					Back to sign in
				</Link>
			</p>
		</>
	);
}
