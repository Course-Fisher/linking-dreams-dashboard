import { useQuery } from "@tanstack/react-query";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { BannersTab } from "#/features/admin/banners/views";
import { FaqsView } from "#/features/admin/faqs/views";
import { SettingsForm } from "#/features/admin/settings/components/form";
import { SettingsLoadingArt } from "#/features/admin/settings/components/settings-illustrations";
import { getSettingsOptions } from "#/features/admin/settings/queries";
import { TourPreferences } from "#/features/shared/tutorial/components/tour-preferences";
import { ContactView } from "./contact";
import { LegalView } from "./legal";

export function SettingsView() {
	const { data: settings, isLoading } = useQuery(getSettingsOptions());

	return (
		<ListCard
			title="App settings"
			description="Site identity, branding, social links, SEO, banners, FAQs, contact info, legal documents, and platform-wide controls."
			isLoading={isLoading || !settings}
			loading={
				<LoadingState art={<SettingsLoadingArt />} text="Loading settings…" />
			}
		>
			<Tabs defaultValue="general">
				<TabsList>
					<TabsTrigger value="general">General</TabsTrigger>
					<TabsTrigger value="branding">Branding</TabsTrigger>
					<TabsTrigger value="social">Social links</TabsTrigger>
					<TabsTrigger value="seo">SEO & Legal</TabsTrigger>
					<TabsTrigger value="maintenance">Maintenance</TabsTrigger>
					<TabsTrigger value="banners">Banners</TabsTrigger>
					<TabsTrigger value="faqs">FAQs</TabsTrigger>
					<TabsTrigger value="contact">Contact</TabsTrigger>
					<TabsTrigger value="terms">Terms of use</TabsTrigger>
					<TabsTrigger value="privacy">Privacy policy</TabsTrigger>
					<TabsTrigger value="preferences">Preferences</TabsTrigger>
				</TabsList>

				{settings && <SettingsForm settings={settings} />}

				<TabsContent value="banners" className="pt-4">
					<BannersTab />
				</TabsContent>

				<TabsContent value="faqs" className="pt-4">
					<FaqsView />
				</TabsContent>

				<TabsContent value="contact" className="pt-4">
					<ContactView />
				</TabsContent>

				<TabsContent value="terms" className="pt-4">
					<LegalView doc="terms" />
				</TabsContent>

				<TabsContent value="privacy" className="pt-4">
					<LegalView doc="privacy" />
				</TabsContent>

				<TabsContent value="preferences" className="pt-4">
					<TourPreferences tourId="admin" />
				</TabsContent>
			</Tabs>
		</ListCard>
	);
}
