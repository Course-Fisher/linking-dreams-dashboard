import { axiosInstance } from "#/lib/api-client";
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
}

export interface ICategoriesPage {
	data: ICategory[];
	page: number;
	limit: number;
	hasMore: boolean;
}

// Paginated/searchable/sortable admin management listing (GET /categories/manage
// → findAllForAdmin). The unpaginated `fetchCategories` above still feeds
// dropdowns/topic lists, so it stays untouched.
export async function fetchAdminCategories(
	params?: CategoryListParams,
): Promise<ICategoriesPage> {
	const { data } = await axiosInstance.get<ICategoriesPage>(
		"/categories/manage",
		{ params: { ...params, limit: params?.limit ?? 10 } },
	);
	return data;
}

export async function fetchCategory(id: string): Promise<ICategory> {
	const { data } = await axiosInstance.get<ICategory>(`/categories/${id}`);
	return data;
}

export async function createCategory(
	payload: ICreateCategoryPayload,
): Promise<ICategory> {
	const { data } = await axiosInstance.post<ICategory>("/categories", payload);
	return data;
}

export async function updateCategory(
	id: string,
	payload: IUpdateCategoryPayload,
): Promise<ICategory> {
	const { data } = await axiosInstance.patch<ICategory>(
		`/categories/${id}`,
		payload,
	);
	return data;
}

export async function deleteCategory(id: string): Promise<void> {
	await axiosInstance.delete(`/categories/${id}`);
}
