import { queryOptions } from "@tanstack/react-query";
import { fetchInstructorAccess } from "./services";

export const instructorAccessKeys = {
	all: ["instructor", "access"] as const,
	current: () => [...instructorAccessKeys.all, "current"] as const,
};

export const getInstructorAccessOptions = (silent = false) =>
	queryOptions({
		queryKey: instructorAccessKeys.current(),
		queryFn: () => fetchInstructorAccess(silent),
		staleTime: 5 * 60 * 1000,
	});
