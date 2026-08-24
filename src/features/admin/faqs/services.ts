import { axiosInstance } from "#/lib/api-client";
import type {
	ICreateFaqPayload,
	IFaq,
	IFaqsPage,
	IUpdateFaqPayload,
} from "./types";

export interface FaqListParams extends Record<string, unknown> {
	search?: string;
	category?: string;
	isPublished?: boolean;
	page?: number;
	limit?: number;
}

export const fetchFaqs = async (params?: FaqListParams) => {
	const { data } = await axiosInstance.get<IFaqsPage>("/admin/faqs", {
		params: { limit: 10, ...params },
	});
	return data;
};

export const fetchFaqCategories = async () => {
	const { data } = await axiosInstance.get<string[]>("/admin/faqs/categories");
	return data;
};

export const createFaq = async (payload: ICreateFaqPayload) => {
	const { data } = await axiosInstance.post<IFaq>("/admin/faqs", payload);
	return data;
};

export const updateFaq = async (id: number, payload: IUpdateFaqPayload) => {
	const { data } = await axiosInstance.patch<IFaq>(
		`/admin/faqs/${id}`,
		payload,
	);
	return data;
};

export const deleteFaq = async (id: number) => {
	await axiosInstance.delete(`/admin/faqs/${id}`);
};
