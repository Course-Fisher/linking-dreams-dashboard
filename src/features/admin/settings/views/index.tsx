import { useQuery } from "@tanstack/react-query";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SettingsForm } from "#/features/admin/settings/components/form";
import { SettingsLoadingArt } from "#/features/admin/settings/components/settings-illustrations";
import { getSettingsOptions } from "#/features/admin/settings/queries";

export function SettingsView() {
	const { data: settings, isLoading } = useQuery(getSettingsOptions());

	return (
		<ListCard
			title="App settings"
			description="Site identity, branding, social links, SEO, and platform-wide controls."
			isLoading={isLoading || !settings}
			loading={
				<LoadingState art={<SettingsLoadingArt />} text="Loading settings…" />
			}
		>
			{settings && <SettingsForm settings={settings} />}
		</ListCard>
	);
}
