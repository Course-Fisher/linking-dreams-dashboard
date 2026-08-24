import { axiosInstance } from "#/lib/api-client";
import type { IStudentActivityResponse, IStudentDetail } from "./types";

export async function fetchInstructorStudentDetail(id: string) {
	const { data } = await axiosInstance.get<IStudentDetail>(
		`/instructor/students/${id}`,
	);
	return data;
}

export async function fetchInstructorStudentActivity(
	id: string,
	params?: { limit?: number },
) {
	const { data } = await axiosInstance.get<IStudentActivityResponse>(
		`/instructor/students/${id}/activity`,
		{ params },
	);
	return data;
}

export interface ICreatePerformanceRecordPayload {
	courseId: number;
	category: "presentation" | "participation" | "overall";
	title: string;
	score?: number;
	maxScore?: number;
	metadata?: Record<string, unknown>;
}

export async function createPerformanceRecord(
	studentId: string,
	data: ICreatePerformanceRecordPayload,
) {
	const response = await axiosInstance.post(
		`/instructor/students/${studentId}/performance-records`,
		data,
	);
	return response.data;
}
