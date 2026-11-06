import { useQuery } from "@tanstack/react-query";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { CustomerCareView } from "#/features/admin/customer-care/views";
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
			description="Site identity, branding, social links, SEO, FAQs, contact info, customer care, legal documents, and platform-wide controls."
			isLoading={isLoading || !settings}
			loading={
				<LoadingState art={<SettingsLoadingArt />} text="Loading settings…" />
			}
		>
			<Tabs
				defaultValue="general"
				orientation="vertical"
				className="flex-row gap-6"
			>
				<TabsList className="h-fit w-44 shrink-0 flex-col items-stretch gap-1 bg-transparent p-0">
					<p className="px-2 pt-1 pb-1 text-xs font-bold text-muted-foreground">
						Site
					</p>
					<TabsTrigger value="general" className="justify-start">
						General
					</TabsTrigger>
					<TabsTrigger value="branding" className="justify-start">
						Branding
					</TabsTrigger>
					<TabsTrigger value="social" className="justify-start">
						Social links
					</TabsTrigger>
					<TabsTrigger value="seo" className="justify-start">
						SEO
					</TabsTrigger>

					<p className="px-2 pt-3 pb-1 text-xs font-bold text-muted-foreground">
						Content
					</p>
					<TabsTrigger value="faqs" className="justify-start">
						FAQs
					</TabsTrigger>
					<TabsTrigger value="contact" className="justify-start">
						Contact
					</TabsTrigger>
					<TabsTrigger value="customer-care" className="justify-start">
						Customer care
					</TabsTrigger>

					<p className="px-2 pt-3 pb-1 text-xs font-bold text-muted-foreground">
						Legal
					</p>
					<TabsTrigger value="terms" className="justify-start">
						Terms of use
					</TabsTrigger>
					<TabsTrigger value="privacy" className="justify-start">
						Privacy policy
					</TabsTrigger>

					<p className="px-2 pt-3 pb-1 text-xs font-bold text-muted-foreground">
						System
					</p>
					<TabsTrigger value="maintenance" className="justify-start">
						Maintenance
					</TabsTrigger>
					<TabsTrigger value="preferences" className="justify-start">
						Preferences
					</TabsTrigger>
				</TabsList>

				<div className="min-w-0 flex-1">
					{settings && <SettingsForm settings={settings} />}

					<TabsContent value="faqs">
						<FaqsView />
					</TabsContent>

					<TabsContent value="contact">
						<ContactView />
					</TabsContent>

					<TabsContent value="customer-care">
						<CustomerCareView />
					</TabsContent>

					<TabsContent value="terms">
						<LegalView doc="terms" />
					</TabsContent>

					<TabsContent value="privacy">
						<LegalView doc="privacy" />
					</TabsContent>

					<TabsContent value="preferences">
						<TourPreferences tourId="admin" />
					</TabsContent>
				</div>
			</Tabs>
		</ListCard>
	);
}
