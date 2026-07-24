export interface IAdvertisement {
	id: number;
	title: string;
	type: string;
	placement: string;
	screen?: string | null;
	courseId?: number | null;
	imageUrl?: string | null;
	linkUrl?: string | null;
	metadata?: Record<string, unknown> | null;
	order: number;
	isPublished: boolean;
	createdAt: string;
	updatedAt: string;
}

export type IAdvertisementsResponse = {
	data: IAdvertisement[];
	page: number;
	limit: number;
	hasMore: boolean;
};

export type ICreateAdvertisementPayload = Omit<
	IAdvertisement,
	"id" | "createdAt" | "updatedAt"
>;
export type IUpdateAdvertisementPayload = Partial<ICreateAdvertisementPayload>;
