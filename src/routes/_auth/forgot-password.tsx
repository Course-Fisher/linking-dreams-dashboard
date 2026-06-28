import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import { FieldGroup } from "#/components/ui/field";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_auth/forgot-password")({
	component: ForgotPasswordPage,
});

const formSchema = z.object({
	email: z.email("Please enter a valid email address."),
});

function ForgotPasswordPage() {
	const [sentTo, setSentTo] = useState<string | null>(null);
	const [formError, setFormError] = useState<string | null>(null);

	const form = useAppForm({
		defaultValues: {
			email: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			setFormError(null);

			const { error } = await authClient.requestPasswordReset({
				email: value.email,
				redirectTo: `${window.location.origin}/reset-password`,
			});

			if (error) {
				setFormError(error.message ?? "Could not send reset email");
				return;
			}

			setSentTo(value.email);
		},
	});

	if (sentTo) {
		return (
			<>
				<AuthFormHeader
					kicker="Check your inbox"
					title="Reset link sent"
					description={`We sent a password reset link to ${sentTo}. The link will expire shortly, so use it soon.`}
				/>
				<Button
					type="button"
					variant="outline"
					className="w-full"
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
			</>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker="Reset your password"
				title="Forgot your password?"
				description="Enter your email and we'll send you a link to reset it."
			/>

			{formError && (
				<AuthErrorAlert title="Couldn't send reset email" message={formError} />
			)}

			<form
				id="forgot-password-form"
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

					<form.AppForm>
						<form.SubmitButton className="w-full">
							Send reset link
						</form.SubmitButton>
					</form.AppForm>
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
		</>
	);
}
