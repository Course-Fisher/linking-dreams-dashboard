import { createFileRoute } from "@tanstack/react-router";
import { ChangePasswordPage } from "#/components/shared/change-password-page";

export const Route = createFileRoute("/_protected/instructor/change-password/")(
	{
		component: ChangePasswordPage,
		staticData: {
			breadcrumb: "Change password",
		},
	},
);
