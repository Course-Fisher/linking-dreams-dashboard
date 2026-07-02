import { createFileRoute } from "@tanstack/react-router";
import { ListCard } from "#/components/shared/list-card";

export const Route = createFileRoute("/_protected/instructor/settings/")({
	component: InstructorSettingsPage,
	staticData: {
		breadcrumb: "Settings",
	},
});

function InstructorSettingsPage() {
	return (
		<ListCard title="Settings" description="Manage your account settings.">
			<p className="py-4 text-sm text-muted-foreground">
				Nothing to configure here yet.
			</p>
		</ListCard>
	);
}
