import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import * as z from "zod";

import { AuthSplitLayout } from "#/components/auth/auth-split-layout";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/forgot-password")({
	head: () => ({
		links: [
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&display=swap",
			},
		],
	}),
	component: ForgotPasswordPage,
});

const formSchema = z.object({
	email: z.email("Please enter a valid email address."),
});

function ForgotPasswordPage() {
	const [sentTo, setSentTo] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			email: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			const { error } = await authClient.requestPasswordReset({
				email: value.email,
				redirectTo: `${window.location.origin}/reset-password`,
			});

			if (error) {
				toast.error(error?.message ?? "Could not send reset email");
				return;
			}

			setSentTo(value.email);
		},
	});

	if (sentTo) {
		return (
			<AuthSplitLayout>
				<div className="mb-2">
					<h2 className="auth-display text-2xl font-medium text-foreground">
						Check your inbox
					</h2>
					<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
						We sent a password reset link to{" "}
						<span className="font-medium text-foreground">{sentTo}</span>. The
						link will expire shortly, so use it soon.
					</p>
				</div>
				<Button
					type="button"
					variant="outline"
					className="mt-6 w-full"
					onClick={() => setSentTo(null)}
				>
					Use a different email
				</Button>
				<p className="mt-6 text-center text-sm text-muted-foreground">
					<Link
						to="/login"
						className="font-medium text-primary underline-offset-4 hover:underline"
					>
						Back to sign in
					</Link>
				</p>
			</AuthSplitLayout>
		);
	}

	return (
		<AuthSplitLayout>
			<div className="mb-8">
				<h2 className="auth-display text-2xl font-medium text-foreground">
					Forgot your password?
				</h2>
				<p className="mt-2 text-sm text-muted-foreground">
					Enter your email and we'll send you a link to reset it.
				</p>
			</div>

			<form
				id="forgot-password-form"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.Field name="email">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Email</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
										type="email"
										placeholder="you@example.com"
										autoComplete="email"
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Subscribe
						selector={(state) => [state.isSubmitting, state.canSubmit]}
					>
						{([isSubmitting, canSubmit]) => (
							<Button
								type="submit"
								form="forgot-password-form"
								disabled={isSubmitting || !canSubmit}
								className="w-full"
							>
								{isSubmitting && <Spinner />}
								Send reset link
							</Button>
						)}
					</form.Subscribe>
				</FieldGroup>
			</form>

			<p className="mt-6 text-center text-sm text-muted-foreground">
				<Link
					to="/login"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					Back to sign in
				</Link>
			</p>
		</AuthSplitLayout>
	);
}
