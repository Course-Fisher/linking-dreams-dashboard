import type {
	IStudent,
	IStudentActivityResponse,
	IStudentDetail,
} from "#/features/shared/students/types";
import type { CursorSearchPaginationParams, IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export type StudentScope = "admin" | "instructor";

/** Student detail + overall analysis. Backend scopes the data by role:
 * admins see platform-wide, instructors see only their own courses. */
export async function fetchStudentDetail(scope: StudentScope, id: string) {
	const { data } = await axiosInstance.get<IStudentDetail>(
		`/${scope}/students/${id}`,
	);
	return data;
}

export async function fetchStudentActivity(
	scope: StudentScope,
	id: string,
	params?: { limit?: number },
) {
	const { data } = await axiosInstance.get<IStudentActivityResponse>(
		`/${scope}/students/${id}/activity`,
		{ params },
	);
	return data;
}

export async function fetchAdminDashboardStudents(
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/dashboard/students",
		{ params },
	);
	return data;
}

export async function fetchInstructorDashboardStudents(
	params?: CursorSearchPaginationParams,
) {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
}
