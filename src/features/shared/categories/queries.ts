import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { categoriesKeys } from "./constants";
import {
	type CategoryListParams,
	fetchAdminCategories,
	fetchCategories,
	fetchCategory,
} from "./services";

export const getCategoriesOptions = () =>
	queryOptions({
		queryKey: categoriesKeys.lists(),
		queryFn: fetchCategories,
	});

export const getAdminCategoriesPageOptions = (
	persona: Persona,
	params?: CategoryListParams,
) =>
	queryOptions({
		queryKey: categoriesKeys.manage(persona, params as Record<string, unknown>),
		queryFn: () => fetchAdminCategories(persona, params),
		placeholderData: keepPreviousData,
	});

export const getCategoryOptions = (id: string) =>
	queryOptions({
		queryKey: categoriesKeys.detail(id),
		queryFn: () => fetchCategory(id),
	});
