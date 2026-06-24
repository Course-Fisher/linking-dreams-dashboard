import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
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
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/login")({
	head: () => ({
		links: [
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&display=swap",
			},
		],
	}),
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
		} else if (organization?.kind === "instructor") {
			navigate({ to: "/instructor", replace: true });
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
		<AuthSplitLayout>
			<div className="mb-8">
				<h2 className="auth-display text-2xl font-medium text-foreground">
					Welcome back
				</h2>
				<p className="mt-2 text-sm text-muted-foreground">
					Sign in to manage your courses and students.
				</p>
			</div>

			<form
				id="login-form"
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

					<form.Field name="password">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<div className="flex items-center justify-between">
										<FieldLabel htmlFor={field.name}>Password</FieldLabel>
										<Link
											to="/forgot-password"
											className="text-xs text-primary underline-offset-4 hover:underline"
										>
											Forgot password?
										</Link>
									</div>
									<PasswordInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
										placeholder="Enter your password"
										autoComplete="current-password"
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
								form="login-form"
								disabled={isSubmitting || !canSubmit}
								className="w-full"
							>
								{isSubmitting && <Spinner />}
								Sign in
							</Button>
						)}
					</form.Subscribe>
				</FieldGroup>
			</form>

			<p className="mt-6 text-center text-sm text-muted-foreground">
				New here?{" "}
				<Link
					to="/signup"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					Create an instructor account
				</Link>
			</p>
		</AuthSplitLayout>
	);
}
