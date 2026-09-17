import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";
import * as z from "zod";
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
	username: z
		.string()
		.min(3, "Username must be at least 3 characters.")
		.max(30, "Username must be at most 30 characters."),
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
	const {
		data: session,
		isPending: isSessionPending,
		isRefetching: isSessionRefetching,
	} = authClient.useSession();

	const { data: organization } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !isSessionPending && !isSessionRefetching && !!session?.user,
		retry: false,
	});

	useEffect(() => {
		if (organization?.kind === "platform") {
			navigate({ href: redirect ?? "/admin", replace: true });
		}
	}, [organization, navigate, redirect]);

	const form = useAppForm({
		defaultValues: {
			username: "",
			password: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			const { error } = await authClient.signIn.username({
				username: value.username,
				password: value.password,
			});

			if (error) {
				toast.error(error.message ?? "Error while login");
				return;
			}
		},
	});

	return (
		<div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
			<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800/30 via-slate-950/50 to-slate-950" />
			<div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-size-[32px_32px]" />
			<div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent_50%)]" />

			<div className="relative z-10 w-full max-w-sm">
				<div className="mb-8 text-center">
					<span className="font-mono text-xs tracking-[0.2em] text-primary/80">
						[ ADMIN<span className="animate-pulse">_</span> ]
					</span>
					<img
						src="/logo.svg"
						alt="Coursefisher"
						width={185}
						height={70}
						className="mx-auto mt-3 h-14 w-auto drop-shadow-lg"
					/>
					<p className="mt-2 text-xs text-white/50">
						Platform administration console
					</p>
				</div>

				<div className="rounded-xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/50 backdrop-blur-md ring-1 ring-white/5">
					<form
						id="admin-login-form"
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
					>
						<FieldGroup>
							<form.AppField name="username">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel
												htmlFor={field.name}
												className="font-mono text-xs tracking-wide text-white/70 uppercase"
											>
												Username
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												aria-invalid={isInvalid}
												type="text"
												placeholder="admin"
												autoComplete="username"
												autoCapitalize="none"
												spellCheck={false}
												className="border-white/10 bg-white/5 text-white placeholder:text-white/30 focus-visible:border-primary/50 focus-visible:ring-primary/20 focus-visible:bg-white/10"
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
												className="font-mono text-xs tracking-wide text-white/70 uppercase"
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
												className="border-white/10 bg-white/5 focus-within:border-primary/50 focus-within:bg-white/10 has-[[data-slot=input-group-control]:focus-visible]:border-primary/50 has-[[data-slot=input-group-control]:focus-visible]:ring-primary/20"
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
								<form.SubmitButton className="w-full">
									Sign in
								</form.SubmitButton>
							</form.AppForm>
						</FieldGroup>
					</form>

					<div className="mt-4 space-y-2">
						<PasskeySignInButton
							onError={toast.error}
							className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20"
						/>
					</div>
				</div>

				<p className="mt-6 text-center text-xs text-white/40">
					Restricted access. Not an admin?{" "}
					<Link
						to="/login"
						className="text-white/70 underline-offset-4 hover:text-white hover:underline"
					>
						Instructor sign in
					</Link>
				</p>
			</div>
		</div>
	);
}
