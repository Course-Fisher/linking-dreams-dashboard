import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { PasswordInput } from "#/components/auth/password-input";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { authClient } from "#/lib/auth-client";

const searchSchema = z.object({
	token: z.string().optional(),
});

export const Route = createFileRoute("/_auth/reset-password")({
	validateSearch: (search) => searchSchema.parse(search),
	component: ResetPasswordPage,
});

const formSchema = z
	.object({
		password: z.string().min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});

function ResetPasswordPage() {
	const navigate = useNavigate();
	const { token } = Route.useSearch();
	const [formError, setFormError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			password: "",
			confirmPassword: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			setFormError(null);

			const { error } = await authClient.resetPassword({
				newPassword: value.password,
				token,
			});

			if (error) {
				setFormError(error.message ?? "Could not reset password");
				return;
			}

			toast.success("Password updated. You can now sign in.");
			await navigate({ to: "/login" });
		},
	});

	if (!token) {
		return (
			<>
				<AuthFormHeader
					kicker="Reset link"
					title="Reset link invalid"
					description="This password reset link is missing or has expired. Request a new one to continue."
				/>
				<Button asChild className="w-full">
					<Link to="/forgot-password">Request a new link</Link>
				</Button>
			</>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker="Set a new password"
				title="Choose a new password"
				description="Pick a strong password for your instructor account."
			/>

			{formError && (
				<AuthErrorAlert title="Couldn't reset password" message={formError} />
			)}

			<form
				id="reset-password-form"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.Field name="password">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>New password</FieldLabel>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Min. 8 characters"
										autoComplete="new-password"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="confirmPassword">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Confirm password</FieldLabel>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Re-enter your password"
										autoComplete="new-password"
										aria-invalid={isInvalid}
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
								form="reset-password-form"
								disabled={isSubmitting || !canSubmit}
								className="w-full"
							>
								{isSubmitting && <Spinner />}
								Update password
							</Button>
						)}
					</form.Subscribe>
				</FieldGroup>
			</form>
		</>
	);
}
