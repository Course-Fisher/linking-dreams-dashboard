import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import { FieldGroup } from "#/components/ui/field";
import { authClient } from "#/lib/auth-client";
import { translate, useTranslation } from "#/lib/i18n";

export const Route = createFileRoute("/_auth/forgot-password")({
	component: ForgotPasswordPage,
});

const formSchema = z.object({
	email: z.email(translate("validation.email")),
});

function ForgotPasswordPage() {
	const { t } = useTranslation();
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
				setFormError(error.message ?? t("auth.forgot.genericError"));
				return;
			}

			setSentTo(value.email);
		},
	});

	if (sentTo) {
		return (
			<>
				<AuthFormHeader
					kicker={t("auth.forgot.sentKicker")}
					title={t("auth.forgot.sentTitle")}
					description={t("auth.forgot.sentDescription", { email: sentTo })}
				/>
				<Button
					type="button"
					variant="outline"
					className="w-full"
					onClick={() => setSentTo(null)}
				>
					{t("auth.forgot.useDifferentEmail")}
				</Button>
				<p className="mt-6 text-center text-sm text-muted-foreground">
					<Link
						to="/login"
						className="font-medium text-primary underline-offset-4 hover:underline"
					>
						{t("auth.backToSignIn")}
					</Link>
				</p>
			</>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker={t("auth.forgot.kicker")}
				title={t("auth.forgot.title")}
				description={t("auth.forgot.description")}
			/>

			{formError && (
				<AuthErrorAlert title={t("auth.forgot.failed")} message={formError} />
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
								label={t("auth.field.email")}
								type="email"
								placeholder={t("auth.field.emailPlaceholder")}
							/>
						)}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton className="w-full">
							{t("auth.forgot.submit")}
						</form.SubmitButton>
					</form.AppForm>
				</FieldGroup>
			</form>

			<p className="mt-6 text-center text-sm text-muted-foreground">
				<Link
					to="/login"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					{t("auth.backToSignIn")}
				</Link>
			</p>
		</>
	);
}
