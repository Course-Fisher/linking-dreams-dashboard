import { createFileRoute } from "@tanstack/react-router";
import { ListCard } from "#/components/shared/list-card";
import { TourPreferences } from "#/features/shared/tutorial/components/tour-preferences";

export const Route = createFileRoute("/_protected/instructor/settings/")({
	component: InstructorSettingsPage,
	staticData: {
		breadcrumb: "Settings",
	},
});

function InstructorSettingsPage() {
	return (
		<ListCard title="Settings" description="Manage your account settings.">
			<div className="py-4">
				<TourPreferences tourId="instructor" />
			</div>
		</ListCard>
	);
}
