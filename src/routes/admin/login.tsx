import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import * as z from "zod";
import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { PasskeySignInButton } from "#/components/auth/passkey-sign-in-button";
import { PasswordInput } from "#/components/auth/password-input";
import { useAppForm } from "#/components/form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/admin/login")({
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
  const redirect =
    rawRedirect?.startsWith("/login") || rawRedirect?.startsWith("/admin/login")
      ? undefined
      : rawRedirect;
  const { data: session } = authClient.useSession();
  const [formError, setFormError] = useState<string | null>(null);

  const { data: organization } = useQuery({
    ...getCurrentOrganizationOptions(),
    enabled: !!session?.user,
    retry: false,
  });

  useEffect(() => {
    if (organization?.kind === "platform") {
      navigate({ href: redirect ?? "/admin", replace: true });
    }
  }, [organization, navigate, redirect]);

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
        setFormError(error.message ?? "Error while login");
        return;
      }
    },
  });

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-neutral-950 p-6">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-size-[36px_36px] mask-[radial-gradient(ellipse_70%_60%_at_50%_40%,black_40%,transparent_100%)]" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="font-mono text-xs tracking-[0.2em] text-emerald-400/90">
            [ ADMIN<span className="animate-pulse">_</span> ]
          </span>
          <h1 className="mt-3 text-lg font-bold text-white">Linking Dreams</h1>
          <p className="mt-1 text-xs text-white/40">
            Platform administration console
          </p>
        </div>

        {formError && (
          <AuthErrorAlert
            title="Couldn't sign in"
            message={formError}
            className="border-red-500/20 bg-red-500/10 text-red-300 **:data-[slot=alert-description]:text-red-300/80!"
          />
        )}

        <div className="rounded-xl border border-white/10 bg-white/3 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm">
          <form
            id="admin-login-form"
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField name="email">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="font-mono text-xs tracking-wide text-white/60 uppercase"
                      >
                        Email
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        type="email"
                        placeholder="admin@linkingdreams.com"
                        autoComplete="email"
                        className="border-white/10 bg-black/30 text-white placeholder:text-white/30 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.AppField>

              <form.AppField name="password">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="font-mono text-xs tracking-wide text-white/60 uppercase"
                      >
                        Password
                      </FieldLabel>
                      <PasswordInput
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className="border-white/10 bg-black/30 focus-within:border-emerald-400/50 has-[[data-slot=input-group-control]:focus-visible]:border-emerald-400/50 has-[[data-slot=input-group-control]:focus-visible]:ring-emerald-400/20"
                        inputClassName="text-white placeholder:text-white/30"
                        toggleClassName="text-white/50 hover:text-white"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.AppField>

              <form.AppForm>
                <form.SubmitButton className="w-full bg-emerald-500 text-neutral-950 hover:bg-emerald-400">
                  Sign in
                </form.SubmitButton>
              </form.AppForm>
            </FieldGroup>
          </form>

          <div className="mt-4 space-y-2">
            <PasskeySignInButton
              onError={setFormError}
              className="border-white/10 bg-black/30 text-white hover:bg-white/10"
            />
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-white/35">
          Restricted access. Not an admin?{" "}
          <Link
            to="/login"
            className="text-white/60 underline-offset-4 hover:text-white hover:underline"
          >
            Instructor sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
