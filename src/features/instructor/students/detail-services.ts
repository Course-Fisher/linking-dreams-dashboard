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

export interface IPerformanceReport {
	assignments: {
		total: number;
		submitted: number;
		completionPercent: number;
		averageScore: number | null;
	};
	performance: {
		category: "presentation" | "participation" | "overall";
		averageScore: number | null;
		count: number;
	}[];
	attendance: {
		total: number;
		present: number;
		late: number;
		absent: number;
		percentage: number;
	};
	overallProgress: {
		totalLessons: number;
		lessonsCompleted: number;
		progressPercent: number;
	};
}

export async function fetchStudentPerformanceReport(
	studentId: string,
	courseId: string,
) {
	const { data } = await axiosInstance.get<IPerformanceReport>(
		`/instructor/students/${studentId}/performance-report`,
		{ params: { courseId } },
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
