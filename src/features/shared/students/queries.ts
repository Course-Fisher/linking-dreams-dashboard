import { queryOptions } from "@tanstack/react-query";
import { studentsKeys } from "#/features/shared/students/constants";
import {
	fetchAdminDashboardStudents,
	fetchCourseStudents,
	fetchInstructorDashboardStudents,
	fetchStudent,
	fetchStudentActivity,
	fetchStudentDetail,
	fetchStudents,
} from "#/features/shared/students/services";
import type {
	CursorPaginationParams,
	CursorSearchPaginationParams,
} from "#/types";

export const getStudentsOptions = (params?: CursorSearchPaginationParams) => {
	return queryOptions({
		queryKey: studentsKeys.lists(params),
		queryFn: () => fetchStudents(params),
	});
};

export const getCourseStudentsOptions = (
	courseId: string,
	params?: CursorPaginationParams,
) => {
	return queryOptions({
		queryKey: studentsKeys.listsByCourse(courseId, params),
		queryFn: () => fetchCourseStudents(courseId, params),
	});
};

export const getStudentOptions = (id: string) => {
	return queryOptions({
		queryKey: studentsKeys.detail(id),
		queryFn: () => fetchStudent(id),
	});
};

export const getStudentDetailOptions = (id: string) => {
	return queryOptions({
		queryKey: studentsKeys.detail(id),
		queryFn: () => fetchStudentDetail(id),
	});
};

export const getStudentActivityOptions = (
	id: string,
	params?: { limit?: number },
) => {
	return queryOptions({
		queryKey: studentsKeys.activity(id, params),
		queryFn: () => fetchStudentActivity(id, params),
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
