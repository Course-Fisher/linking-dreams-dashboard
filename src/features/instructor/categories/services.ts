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
