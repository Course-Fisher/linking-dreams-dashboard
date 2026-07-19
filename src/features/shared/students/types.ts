import type { IResourceFile } from "#/features/shared/resources/types";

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

export interface IStudentAssignmentSubmission {
	id: string;
	assignmentId: string;
	studentId: string;
	status: "submitted" | "graded";
	score: string | null;
	gradedAt: string | null;
	gradedById: string | null;
	metadata?: Record<string, unknown>;
	submittedAt: string;
	files: IResourceFile[];
	assignment: {
		id: string;
		title: string;
		lessonId: string | number;
		dueAt?: string | null;
		maxScore?: number | null;
	};
}
