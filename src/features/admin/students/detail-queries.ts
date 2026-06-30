import { queryOptions } from "@tanstack/react-query";
import {
	fetchAdminStudentActivity,
	fetchAdminStudentDetail,
} from "./detail-services";

export const getAdminStudentDetailOptions = (id: string) =>
	queryOptions({
		queryKey: ["admin", "students", "detail", id] as const,
		queryFn: () => fetchAdminStudentDetail(id),
	});

export const getAdminStudentActivityOptions = (
	id: string,
	params?: { limit?: number },
) =>
	queryOptions({
		queryKey: ["admin", "students", "detail", id, "activity", params] as const,
		queryFn: () => fetchAdminStudentActivity(id, params),
	});
