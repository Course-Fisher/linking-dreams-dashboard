export interface ISocialLinks {
	facebook?: string;
	twitter?: string;
	instagram?: string;
	linkedin?: string;
	youtube?: string;
}

export interface IAppSettings {
	id: number;
	siteName: string;
	siteDescription: string | null;
	supportEmail: string | null;
	contactPhone: string | null;
	logoUrl: string | null;
	faviconUrl: string | null;
	paymentQrImageUrl: string | null;
	socialLinks: ISocialLinks | null;
	maintenanceMode: boolean;
	maintenanceMessage: string | null;
	seoTitle: string | null;
	seoDescription: string | null;
	termsUrl: string | null;
	privacyUrl: string | null;
	updatedAt: string;
}

export type IUpdateSettingsPayload = Partial<
	Omit<IAppSettings, "id" | "updatedAt">
>;
