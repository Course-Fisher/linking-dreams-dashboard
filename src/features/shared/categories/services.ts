import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type {
	ICategory,
	ICreateCategoryPayload,
	IUpdateCategoryPayload,
} from "./types";

export async function fetchCategories(): Promise<ICategory[]> {
	const { data } = await axiosInstance.get<ICategory[]>("/categories");
	return data;
}

export type CategorySortField = "title" | "createdAt";

export interface CategoryListParams {
	search?: string;
	sortBy?: CategorySortField;
	sortOrder?: "asc" | "desc";
	page?: number;
	limit?: number;
	parentId?: number;
}

export interface ICategoriesPage {
	data: ICategory[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export async function fetchAdminCategories(
	persona: Persona,
	params?: CategoryListParams,
): Promise<ICategoriesPage> {
	const { data } = await axiosInstance.get<ICategoriesPage>(
		personaPath(persona, "/categories"),
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCategory(id: string): Promise<ICategory> {
	const { data } = await axiosInstance.get<ICategory>(`/categories/${id}`);
	return data;
}

export async function createCategory(
	persona: Persona,
	payload: ICreateCategoryPayload,
): Promise<ICategory> {
	const { data } = await axiosInstance.post<ICategory>(
		personaPath(persona, "/categories"),
		payload,
	);
	return data;
}

export async function updateCategory(
	id: string,
	payload: IUpdateCategoryPayload,
): Promise<ICategory> {
	const { data } = await axiosInstance.patch<ICategory>(
		`/admin/categories/${id}`,
		payload,
	);
	return data;
}

export async function deleteCategory(id: string): Promise<void> {
	await axiosInstance.delete(`/admin/categories/${id}`);
}
