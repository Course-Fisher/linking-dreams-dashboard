export interface IOfferResponse {
	id: number;
	choiceId: string | null;
	choiceLabel: string | null;
	createdAt: string;
	moduleId: number;
	moduleTitle: string;
	courseId: number;
	courseTitle: string;
	studentId: string;
	studentName: string | null;
	studentEmail: string | null;
	studentPhone: string | null;
}

export interface IOfferResponsesParams {
	from?: string;
	to?: string;
	page?: number;
}

export interface IOfferResponsesPage {
	data: IOfferResponse[];
	page: number;
	limit: number;
	hasMore: boolean;
}
