import { axiosInstance } from "#/lib/api-client";
import type { ICategory } from "./types";

export async function fetchCategories(): Promise<ICategory[]> {
	const { data } = await axiosInstance.get<ICategory[]>("/categories");
	return data;
}

export async function fetchCategory(id: string): Promise<ICategory> {
	const { data } = await axiosInstance.get<ICategory>(`/categories/${id}`);
	return data;
}

export async function createCategory(payload: unknown): Promise<ICategory> {
	const { data } = await axiosInstance.post<ICategory>("/categories", payload);
	return data;
}

export async function updateCategory(
	id: string,
	payload: unknown,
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
