import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { PasswordInput } from "#/components/auth/password-input";
import {
	PASSWORD_REQUIREMENTS,
	PasswordRequirements,
} from "#/components/auth/password-requirements";
import { useAppForm } from "#/components/form";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { authClient } from "#/lib/auth-client";
import { translate, useTranslation } from "#/lib/i18n";

export const Route = createFileRoute("/_auth/signup")({
	component: SignupPage,
});

const passwordSchema = PASSWORD_REQUIREMENTS.reduce(
	(schema, requirement) =>
		schema.refine(requirement.test, { message: requirement.label }),
	z.string(),
);

const formSchema = z
	.object({
		name: z.string().min(2, translate("validation.nameMin")),
		email: z.email(translate("validation.email")),
		password: passwordSchema,
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: translate("validation.passwordsMismatch"),
		path: ["confirmPassword"],
	});

function SignupPage() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const [formError, setFormError] = useState<string | null>(null);

	const form = useAppForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			setFormError(null);

			const { error } = await authClient.signUp.email({
				name: value.name,
				email: value.email,
				password: value.password,
				accountType: "instructor",
			});

			if (error) {
				setFormError(error.message ?? t("auth.signup.genericError"));
				return;
			}

			await navigate({
				to: "/verify-email",
				search: { email: value.email },
			});
		},
	});

	return (
		<>
			<AuthFormHeader
				kicker={t("auth.signup.kicker")}
				title={t("auth.signup.title")}
				description={t("auth.signup.description")}
			/>

			{formError && (
				<AuthErrorAlert title={t("auth.signup.failed")} message={formError} />
			)}

			<form
				id="signup-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="name">
						{(field) => (
							<field.TextField
								label={t("auth.field.fullName")}
								placeholder={t("auth.field.fullNamePlaceholder")}
							/>
						)}
					</form.AppField>

					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label={t("auth.field.email")}
								type="email"
								placeholder={t("auth.field.emailPlaceholder")}
							/>
						)}
					</form.AppField>

					<form.AppField name="password">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>
										{t("auth.field.password")}
									</FieldLabel>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder={t("auth.field.createPasswordPlaceholder")}
										autoComplete="new-password"
										aria-invalid={isInvalid}
									/>
									<PasswordRequirements password={field.state.value} />
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.AppField>

					<form.AppField name="confirmPassword">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>
										{t("auth.field.confirmPassword")}
									</FieldLabel>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder={t("auth.field.confirmPasswordPlaceholder")}
										autoComplete="new-password"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton className="w-full">
							{t("auth.signup.submit")}
						</form.SubmitButton>
					</form.AppForm>
				</FieldGroup>
			</form>

			<p className="mt-6 text-center text-sm text-muted-foreground">
				{t("auth.signup.haveAccount")}{" "}
				<Link
					to="/login"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					{t("auth.login.submit")}
				</Link>
			</p>
		</>
	);
}
