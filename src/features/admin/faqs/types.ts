export interface IFaq {
	id: number;
	question: string;
	answer: string;
	category: string | null;
	order: number;
	isPublished: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface IFaqsPage {
	data: IFaq[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export interface ICreateFaqPayload {
	question: string;
	answer: string;
	category?: string;
	order?: number;
	isPublished?: boolean;
}

export type IUpdateFaqPayload = Partial<ICreateFaqPayload>;
