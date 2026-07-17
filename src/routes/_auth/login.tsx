import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import * as z from "zod";
import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { GoogleSignInButton } from "#/components/auth/google-sign-in-button";
import { PasskeySignInButton } from "#/components/auth/passkey-sign-in-button";
import { PasswordInput } from "#/components/auth/password-input";
import { useAppForm } from "#/components/form";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

const searchSchema = z.object({
	redirect: z.string().optional(),
});

export const Route = createFileRoute("/_auth/login")({
	validateSearch: (search) => searchSchema.parse(search),
	component: RouteComponent,
});

const formSchema = z.object({
	email: z.email("Please enter a valid email address."),
	password: z
		.string()
		.min(6, "Password must be at least 6 characters.")
		.max(25, "Password must be at most 25 characters."),
});

function RouteComponent() {
	const navigate = useNavigate();
	const { redirect: rawRedirect } = Route.useSearch();
	// Ignore self-referencing targets (old poisoned /login?redirect=%2Flogin… URLs).
	const redirect =
		rawRedirect?.startsWith("/login") || rawRedirect?.startsWith("/admin/login")
			? undefined
			: rawRedirect;
	const { data: session } = authClient.useSession();
	const [formError, setFormError] = useState<string | null>(null);

	const {
		data: organization,
		isLoading: isOrgLoading,
		isError: isOrgError,
	} = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

	useEffect(() => {
		if (!session?.user || isOrgLoading) return;

		if (organization?.kind === "platform") {
			navigate({ to: redirect ?? "/admin", replace: true });
		} else if (organization?.kind === "instructor") {
			navigate({ to: redirect ?? "/instructor", replace: true });
		} else if (isOrgError || !organization) {
			if (session.user.accountType === "instructor") {
				navigate({ to: redirect ?? "/onboarding", replace: true });
			}
		}
	}, [organization, isOrgLoading, isOrgError, session, navigate, redirect]);

	const form = useAppForm({
		defaultValues: {
			email: "",
			password: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			setFormError(null);

			const { error } = await authClient.signIn.email({
				email: value.email,
				password: value.password,
			});

			if (error) {
				// Unverified accounts are blocked at sign-in. Send a fresh OTP and
				// route to the verification screen instead of showing an error.
				if (error.code === "EMAIL_NOT_VERIFIED") {
					await authClient.emailOtp.sendVerificationOtp({
						email: value.email,
						type: "email-verification",
					});
					await navigate({
						to: "/verify-email",
						search: {
							email: value.email,
							...(redirect ? { redirect } : {}),
						},
					});
					return;
				}

				setFormError(error.message ?? "Error while login");
				return;
			}
		},
	});

	// A session already exists (e.g. arriving straight after email verification
	// or an OAuth callback) — the effect above is about to redirect. Show a
	// spinner instead of the sign-in form so it never flashes on the way out.
	if (session?.user) {
		return (
			<div className="flex min-h-[280px] items-center justify-center">
				<Spinner className="size-6" />
			</div>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker="Instructor sign in"
				title="Welcome back"
				description="Sign in to manage your courses and students."
			/>

			{formError && (
				<AuthErrorAlert title="Couldn't sign in" message={formError} />
			)}

			<form
				id="login-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label="Email"
								type="email"
								placeholder="you@example.com"
							/>
						)}
					</form.AppField>

					<form.AppField name="password">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<div className="flex items-center justify-between">
										<FieldLabel htmlFor={field.name}>Password</FieldLabel>
										<Link
											to="/forgot-password"
											className="text-xs text-primary underline-offset-4 hover:underline"
										>
											Forgot password?
										</Link>
									</div>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
										placeholder="Enter your password"
										autoComplete="current-password"
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton className="w-full">Sign in</form.SubmitButton>
					</form.AppForm>
				</FieldGroup>
			</form>

			<div className="relative my-6">
				<div className="absolute inset-0 flex items-center">
					<span className="w-full border-t" />
				</div>
				<div className="relative flex justify-center text-xs uppercase">
					<span className="bg-background px-2 text-muted-foreground">
						Or continue with
					</span>
				</div>
			</div>

			<div className="space-y-2">
				<GoogleSignInButton
					onError={setFormError}
					callbackURL={redirect ?? "/login"}
				/>
				<PasskeySignInButton onError={setFormError} />
			</div>

			<p className="mt-6 text-center text-sm text-muted-foreground">
				New here?{" "}
				<Link
					to="/signup"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					Create an instructor account
				</Link>
			</p>
		</>
	);
}
