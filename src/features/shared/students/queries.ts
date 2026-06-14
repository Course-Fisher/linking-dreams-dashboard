import { queryOptions } from "@tanstack/react-query";
import { studentsKeys } from "#/features/shared/students/constants";
import {
	fetchAdminDashboardStudents,
	fetchCourseStudents,
	fetchInstructorDashboardStudents,
	fetchStudent,
	fetchStudents,
} from "#/features/shared/students/services";

export const getStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: studentsKeys.lists(params),
		queryFn: () => fetchStudents(params),
	});
};

export const getCourseStudentsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number },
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

export const getAdminDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: studentsKeys.dashboardAdmin(params),
		queryFn: () => fetchAdminDashboardStudents(params),
	});
};

export const getInstructorDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: studentsKeys.dashboardInstructor(params),
		queryFn: () => fetchInstructorDashboardStudents(params),
	});
};
