export interface ICategory {
	id: number;
	slug: string;
	title: string;
	description?: string;
	thumbnail?: string;
	createdAt: string;
	updatedAt: string;
}

export type ICreateCategoryPayload = {
	title: string;
	description?: string;
	thumbnail?: string;
};

export type IUpdateCategoryPayload = Partial<ICreateCategoryPayload>;
