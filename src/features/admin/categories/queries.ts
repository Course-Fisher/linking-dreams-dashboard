import { queryOptions } from "@tanstack/react-query";
import { categoriesKeys } from "./constants";
import { fetchCategories, fetchCategory } from "./services";

export const getCategoriesOptions = () =>
	queryOptions({
		queryKey: categoriesKeys.lists(),
		queryFn: fetchCategories,
		staleTime: 10 * 60 * 1000,
	});

export const getCategoryOptions = (id: string) =>
	queryOptions({
		queryKey: categoriesKeys.detail(id),
		queryFn: () => fetchCategory(id),
	});
