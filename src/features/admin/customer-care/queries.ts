import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { customerCareKeys } from "./constants";
import {
	type CustomerCareListParams,
	fetchCustomerCareContacts,
} from "./services";

export const getCustomerCareContactsOptions = (
	params?: CustomerCareListParams,
) =>
	queryOptions({
		queryKey: customerCareKeys.list(params),
		queryFn: () => fetchCustomerCareContacts(params),
		placeholderData: keepPreviousData,
	});
