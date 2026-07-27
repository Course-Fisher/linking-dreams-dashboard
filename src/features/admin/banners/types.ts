export interface IBanner {
	id: number;
	title: string;
	imageUrl: string;
	linkUrl?: string;
	category?: string;
	order: number;
	isPublished: boolean;
	createdAt: string;
	updatedAt: string;
}

export type IBannersResponse = {
	data: IBanner[];
	nextCursor?: number;
	hasMore: boolean;
};

export type ICreateBannerPayload = Omit<
	IBanner,
	"id" | "createdAt" | "updatedAt" | "imageUrl"
> & {
	imageUrl?: string;
};
export type IUpdateBannerPayload = Partial<ICreateBannerPayload>;
