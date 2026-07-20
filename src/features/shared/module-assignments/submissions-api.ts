import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "#/lib/api-client";
import { moduleAssignmentSubmissionsKeys } from "./constants";
import type { IModuleAssignmentSubmission } from "./types";

export async function fetchModuleAssignmentSubmissions(assignmentId: string) {
	const { data } = await axiosInstance.get<IModuleAssignmentSubmission[]>(
		`/module-assignments/${assignmentId}/submissions`,
	);
	return data;
}

export async function fetchMyModuleAssignmentSubmissions(courseId: string) {
	const { data } = await axiosInstance.get<IModuleAssignmentSubmission[]>(
		`/courses/${courseId}/module-assignments/submissions/mine`,
	);
	return data;
}

export interface IGradeModuleSubmissionPayload {
	score?: number;
	feedback?: string;
	metadata?: Record<string, unknown>;
}

export async function gradeModuleSubmission(
	submissionId: string,
	data: IGradeModuleSubmissionPayload,
) {
	const response = await axiosInstance.patch<IModuleAssignmentSubmission>(
		`/module-assignment-submissions/${submissionId}`,
		{ ...data, status: "graded" },
	);
	return response.data;
}

export const getModuleAssignmentSubmissionsOptions = (assignmentId: string) =>
	queryOptions({
		queryKey: moduleAssignmentSubmissionsKeys.byAssignment(assignmentId),
		queryFn: () => fetchModuleAssignmentSubmissions(assignmentId),
	});

export const getMyModuleAssignmentSubmissionsOptions = (courseId: string) =>
	queryOptions({
		queryKey: moduleAssignmentSubmissionsKeys.mineByCourse(courseId),
		queryFn: () => fetchMyModuleAssignmentSubmissions(courseId),
		enabled: courseId.length > 0,
	});

export function useGradeModuleSubmission(assignmentId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IGradeModuleSubmissionPayload;
		}) => gradeModuleSubmission(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentSubmissionsKeys.byAssignment(assignmentId),
			});
		},
	});
}
