import { queryOptions } from "@tanstack/react-query";
import { fetchInstructorAccess } from "./services";

const instructorAccessKey = ["instructor", "access"] as const;

export const getCurrentOrganizationOptions = (silent = false) =>
	queryOptions({
		queryKey: instructorAccessKey,
		queryFn: () => fetchInstructorAccess(silent),
		staleTime: 5 * 60 * 1000,
	});
