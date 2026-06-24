import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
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

export const Route = createFileRoute("/_auth/forgot-password")({
	component: ForgotPasswordPage,
});

const formSchema = z.object({
	email: z.email("Please enter a valid email address."),
});

function ForgotPasswordPage() {
	const [sentTo, setSentTo] = useState<string | null>(null);
	const [formError, setFormError] = useState<string | null>(null);

	const form = useForm({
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
		</>
	);
}
