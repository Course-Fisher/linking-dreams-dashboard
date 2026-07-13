import { keepPreviousData, queryOptions } from "@tanstack/react-query";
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

export const getAdminCategoriesPageOptions = (params?: CategoryListParams) =>
	queryOptions({
		queryKey: categoriesKeys.manage(params as Record<string, unknown>),
		queryFn: () => fetchAdminCategories(params),
		placeholderData: keepPreviousData,
	});

export const getCategoryOptions = (id: string) =>
	queryOptions({
		queryKey: categoriesKeys.detail(id),
		queryFn: () => fetchCategory(id),
	});
