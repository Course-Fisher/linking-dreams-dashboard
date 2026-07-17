import { queryOptions } from "@tanstack/react-query";
import { organizationKeys } from "./constants";
import { fetchCurrentOrganization } from "./services";

export const getCurrentOrganizationOptions = () =>
	queryOptions({
		queryKey: organizationKeys.current(),
		queryFn: fetchCurrentOrganization,
		staleTime: 5 * 60 * 1000,
	});
