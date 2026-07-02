import { useQuery } from "@tanstack/react-query";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { SettingsForm } from "#/features/admin/settings/components/form";
import { SettingsLoadingArt } from "#/features/admin/settings/components/settings-illustrations";
import { getSettingsOptions } from "#/features/admin/settings/queries";

function SettingsSkeleton() {
	return (
		<div className="flex flex-col items-center gap-4 py-12 text-center">
			<SettingsLoadingArt />
			<p className="text-sm text-muted-foreground">Loading settings…</p>
		</div>
	);
}

export function SettingsView() {
	const { data: settings, isLoading } = useQuery(getSettingsOptions());

	return (
		<div className="py-4">
			<Card>
				<CardHeader>
					<CardTitle>App settings</CardTitle>
					<CardDescription>
						Site identity, branding, social links, SEO, and platform-wide
						controls.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{isLoading || !settings ? (
						<SettingsSkeleton />
					) : (
						<SettingsForm settings={settings} />
					)}
				</CardContent>
			</Card>
		</div>
	);
}
