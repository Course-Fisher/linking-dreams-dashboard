export interface ICategory {
	id: number;
	slug: string;
	title: string;
	description?: string;
	thumbnail?: string;
	parentId: number | null;
	parentTitle?: string | null;
	createdAt: string;
	updatedAt: string;
}

export type ICreateCategoryPayload = {
	title: string;
	description?: string;
	thumbnail?: string;
	parentId?: number | null;
};

export type IUpdateCategoryPayload = Partial<ICreateCategoryPayload>;
