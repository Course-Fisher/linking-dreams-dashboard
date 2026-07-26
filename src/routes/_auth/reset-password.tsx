import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { PasswordInput } from "#/components/auth/password-input";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { authClient } from "#/lib/auth-client";
import { translate, useTranslation } from "#/lib/i18n";

const searchSchema = z.object({
	token: z.string().optional(),
});

export const Route = createFileRoute("/_auth/reset-password")({
	validateSearch: (search) => searchSchema.parse(search),
	component: ResetPasswordPage,
});

const formSchema = z
	.object({
		password: z.string().min(8, translate("validation.passwordMin8")),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: translate("validation.passwordsMismatch"),
		path: ["confirmPassword"],
	});

function ResetPasswordPage() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { token } = Route.useSearch();
	const [formError, setFormError] = useState<string | null>(null);

	const form = useAppForm({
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
				setFormError(error.message ?? t("auth.reset.genericError"));
				return;
			}

			toast.success(t("auth.reset.success"));
			await navigate({ to: "/login" });
		},
	});

	if (!token) {
		return (
			<>
				<AuthFormHeader
					kicker={t("auth.reset.invalidKicker")}
					title={t("auth.reset.invalidTitle")}
					description={t("auth.reset.invalidDescription")}
				/>
				<Button asChild className="w-full">
					<Link to="/forgot-password">{t("auth.reset.requestNewLink")}</Link>
				</Button>
			</>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker={t("auth.reset.kicker")}
				title={t("auth.reset.title")}
				description={t("auth.reset.description")}
			/>

			{formError && (
				<AuthErrorAlert title={t("auth.reset.failed")} message={formError} />
			)}

			<form
				id="reset-password-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="password">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>
										{t("auth.field.newPassword")}
									</FieldLabel>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder={t("auth.field.newPasswordPlaceholder")}
										autoComplete="new-password"
										aria-invalid={isInvalid}
									/>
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
							{t("auth.reset.submit")}
						</form.SubmitButton>
					</form.AppForm>
				</FieldGroup>
			</form>
		</>
	);
}
