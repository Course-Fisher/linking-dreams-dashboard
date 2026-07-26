import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import * as z from "zod";
import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthRedirectGate } from "#/components/auth/auth-redirect-gate";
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
import { useAuthDestination } from "#/features/shared/organization/use-auth-destination";
import { authClient } from "#/lib/auth-client";
import { translate, useTranslation } from "#/lib/i18n";

const searchSchema = z.object({
	redirect: z.string().optional(),
});

export const Route = createFileRoute("/_auth/login")({
	validateSearch: (search) => searchSchema.parse(search),
	component: RouteComponent,
});

const formSchema = z.object({
	email: z.email(translate("validation.email")),
	password: z
		.string()
		.min(6, translate("validation.passwordMin"))
		.max(25, translate("validation.passwordMax")),
});

function RouteComponent() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { redirect: rawRedirect } = Route.useSearch();
	const redirect =
		rawRedirect?.startsWith("/login") || rawRedirect?.startsWith("/admin/login")
			? undefined
			: rawRedirect;
	const [formError, setFormError] = useState<string | null>(null);
	const destination = useAuthDestination(redirect);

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

				setFormError(error.message ?? t("auth.login.genericError"));
				return;
			}
		},
	});

	if (destination.status !== "unauthenticated") {
		return (
			<AuthRedirectGate
				destination={destination}
				loadingLabel={t("session.signingIn")}
			/>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker={t("auth.login.kicker")}
				title={t("auth.login.title")}
				description={t("auth.login.description")}
			/>

			{formError && (
				<AuthErrorAlert title={t("auth.login.failed")} message={formError} />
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
									<div className="flex items-center justify-between">
										<FieldLabel htmlFor={field.name}>
											{t("auth.field.password")}
										</FieldLabel>
										<Link
											to="/forgot-password"
											className="text-xs text-primary underline-offset-4 hover:underline"
										>
											{t("auth.field.forgotPassword")}
										</Link>
									</div>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
										placeholder={t("auth.field.passwordPlaceholder")}
										autoComplete="current-password"
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton className="w-full">
							{t("auth.login.submit")}
						</form.SubmitButton>
					</form.AppForm>
				</FieldGroup>
			</form>

			<div className="relative my-6">
				<div className="absolute inset-0 flex items-center">
					<span className="w-full border-t" />
				</div>
				<div className="relative flex justify-center text-xs uppercase">
					<span className="bg-background px-2 text-muted-foreground">
						{t("auth.login.orContinueWith")}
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
				{t("auth.login.newHere")}{" "}
				<Link
					to="/signup"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					{t("auth.login.createInstructorAccount")}
				</Link>
			</p>
		</>
	);
}
