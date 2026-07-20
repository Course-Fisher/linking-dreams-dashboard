import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { faqsKeys } from "./constants";
import { type FaqListParams, fetchFaqCategories, fetchFaqs } from "./services";

export const getFaqsOptions = (params?: FaqListParams) =>
	queryOptions({
		queryKey: faqsKeys.list(params),
		queryFn: () => fetchFaqs(params),
		placeholderData: keepPreviousData,
	});

export const getFaqCategoriesOptions = () =>
	queryOptions({
		queryKey: faqsKeys.categories(),
		queryFn: fetchFaqCategories,
	});
