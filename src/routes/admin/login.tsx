import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShieldIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as z from "zod";
import { PasswordInput } from "#/components/auth/password-input";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/admin/login")({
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
	const { data: session } = authClient.useSession();

	const { data: organization } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

	useEffect(() => {
		if (organization?.kind === "platform") {
			navigate({ to: "/admin", replace: true });
		}
	}, [organization, navigate]);

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: async ({ value }) => {
			const { error } = await authClient.signIn.email({
				email: value.email,
				password: value.password,
			});

			if (error) {
				toast.error(error?.message ?? "Error while login");
				return;
			}
		},
	});

	return (
		<div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-neutral-950 p-6">
			<style>{`
				.admin-grid {
					background-image:
						linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
						linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
					background-size: 36px 36px;
				}
			`}</style>
			<div className="admin-grid absolute inset-0" />
			<div
				className="absolute top-1/2 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
				style={{ background: "rgba(79, 184, 178, 0.08)" }}
			/>

			<div className="relative z-10 w-full max-w-sm">
				<div className="mb-8 flex flex-col items-center gap-3 text-center">
					<div className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
						<ShieldIcon className="size-5 text-emerald-400" />
					</div>
					<div>
						<span className="font-mono text-[0.65rem] tracking-[0.3em] text-emerald-400/80 uppercase">
							Admin Console
						</span>
						<h1 className="mt-1.5 text-lg font-semibold text-white">
							Linking Dreams
						</h1>
					</div>
				</div>

				<div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/40 backdrop-blur-sm">
					<form
						id="admin-login-form"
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
							</form.Field>

							<form.Field name="password">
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
							</form.Field>

							<form.Subscribe
								selector={(state) => [state.isSubmitting, state.canSubmit]}
							>
								{([isSubmitting, canSubmit]) => (
									<Button
										type="submit"
										form="admin-login-form"
										disabled={isSubmitting || !canSubmit}
										className="w-full bg-emerald-500 text-neutral-950 hover:bg-emerald-400"
									>
										{isSubmitting && <Spinner />}
										Sign in
									</Button>
								)}
							</form.Subscribe>
						</FieldGroup>
					</form>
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
