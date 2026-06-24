import { queryOptions } from "@tanstack/react-query";
import { studentsKeys } from "#/features/shared/students/constants";
import {
	fetchAdminDashboardStudents,
	fetchInstructorDashboardStudents,
	fetchStudentActivity,
	fetchStudentDetail,
	type StudentScope,
} from "#/features/shared/students/services";
import type { CursorSearchPaginationParams } from "#/types";

export const getStudentDetailOptions = (scope: StudentScope, id: string) => {
	return queryOptions({
		queryKey: studentsKeys.detail(id),
		queryFn: () => fetchStudentDetail(scope, id),
	});
};

export const getStudentActivityOptions = (
	scope: StudentScope,
	id: string,
	params?: { limit?: number },
) => {
	return queryOptions({
		queryKey: studentsKeys.activity(id, params),
		queryFn: () => fetchStudentActivity(scope, id, params),
	});
};

export const getAdminDashboardStudentsOptions = (
	params?: CursorSearchPaginationParams,
) => {
	return queryOptions({
		queryKey: studentsKeys.dashboardAdmin(params),
		queryFn: () => fetchAdminDashboardStudents(params),
	});
};

export const getInstructorDashboardStudentsOptions = (
	params?: CursorSearchPaginationParams,
) => {
	return queryOptions({
		queryKey: studentsKeys.dashboardInstructor(params),
		queryFn: () => fetchInstructorDashboardStudents(params),
	});
};
