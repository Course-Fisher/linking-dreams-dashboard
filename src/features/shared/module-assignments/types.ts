import type { IResourceFile } from "#/features/shared/resources/types";

export interface IModuleAssignment {
	id: string;
	courseId: string;
	moduleId: string | number;
	title: string;
	description?: string;
	dueAt?: string | null;
	maxScore?: number | null;
	metadata?: Record<string, unknown>;
	files: IResourceFile[];
	recipientIds?: string[];
	order: number;
	createdAt: string;
	updatedAt: string;
	isAdminCreated?: boolean;
}

export interface IModuleAssignmentSubmission {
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
	student?: { id: string; name: string; email: string };
}
