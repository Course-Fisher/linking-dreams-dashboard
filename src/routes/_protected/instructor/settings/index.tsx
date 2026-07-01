import { createFileRoute } from "@tanstack/react-router";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";

export const Route = createFileRoute("/_protected/instructor/settings/")({
	component: InstructorSettingsPage,
	staticData: {
		breadcrumb: "Settings",
	},
});

function InstructorSettingsPage() {
	return (
		<div className="flex flex-col gap-4 py-4">
			<Card>
				<CardHeader>
					<CardTitle>Settings</CardTitle>
					<CardDescription>Manage your account settings.</CardDescription>
				</CardHeader>
				<CardContent />
			</Card>
		</div>
	);
}
