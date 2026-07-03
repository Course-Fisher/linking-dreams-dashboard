import { useQuery } from "@tanstack/react-query";
import { ListCard } from "#/components/shared/list-card";
import { SettingsForm } from "#/features/admin/settings/components/form";
import { SettingsLoadingArt } from "#/features/admin/settings/components/settings-illustrations";
import { getSettingsOptions } from "#/features/admin/settings/queries";

function SettingsLoading() {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
			<SettingsLoadingArt />
			<p className="text-sm text-muted-foreground">Loading settings…</p>
		</div>
	);
}

export function SettingsView() {
	const { data: settings, isLoading } = useQuery(getSettingsOptions());

	return (
		<ListCard
			title="App settings"
			description="Site identity, branding, social links, SEO, and platform-wide controls."
			isLoading={isLoading || !settings}
			loading={<SettingsLoading />}
		>
			{settings && <SettingsForm settings={settings} />}
		</ListCard>
	);
}
