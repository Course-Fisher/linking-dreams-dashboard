import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import * as z from "zod";

import { AuthSplitLayout } from "#/components/auth/auth-split-layout";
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

export const Route = createFileRoute("/reset-password")({
	validateSearch: (search) => searchSchema.parse(search),
	head: () => ({
		links: [
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&display=swap",
			},
		],
	}),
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

	const form = useForm({
		defaultValues: {
			password: "",
			confirmPassword: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			const { error } = await authClient.resetPassword({
				newPassword: value.password,
				token,
			});

			if (error) {
				toast.error(error?.message ?? "Could not reset password");
				return;
			}

			toast.success("Password updated. You can now sign in.");
			await navigate({ to: "/login" });
		},
	});

	if (!token) {
		return (
			<AuthSplitLayout>
				<div className="mb-2">
					<h2 className="auth-display text-2xl font-medium text-foreground">
						Reset link invalid
					</h2>
					<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
						This password reset link is missing or has expired. Request a new
						one to continue.
					</p>
				</div>
				<Button asChild className="mt-6 w-full">
					<Link to="/forgot-password">Request a new link</Link>
				</Button>
			</AuthSplitLayout>
		);
	}

	return (
		<AuthSplitLayout>
			<div className="mb-8">
				<h2 className="auth-display text-2xl font-medium text-foreground">
					Set a new password
				</h2>
				<p className="mt-2 text-sm text-muted-foreground">
					Choose a strong password for your instructor account.
				</p>
			</div>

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
		</AuthSplitLayout>
	);
}
