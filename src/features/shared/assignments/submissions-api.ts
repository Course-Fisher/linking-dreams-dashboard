import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "#/lib/api-client";
import { assignmentSubmissionsKeys } from "./constants";
import type { IAssignmentSubmission } from "./types";

export async function fetchAssignmentSubmissions(assignmentId: string) {
	const { data } = await axiosInstance.get<IAssignmentSubmission[]>(
		`/assignments/${assignmentId}/submissions`,
	);
	return data;
}

export interface IGradeSubmissionPayload {
	score?: number;
	feedback?: string;
	metadata?: Record<string, unknown>;
}

export async function gradeSubmission(
	submissionId: string,
	data: IGradeSubmissionPayload,
) {
	const response = await axiosInstance.patch<IAssignmentSubmission>(
		`/assignments/submissions/${submissionId}`,
		data,
	);
	return response.data;
}

export const getAssignmentSubmissionsOptions = (assignmentId: string) =>
	queryOptions({
		queryKey: assignmentSubmissionsKeys.byAssignment(assignmentId),
		queryFn: () => fetchAssignmentSubmissions(assignmentId),
	});

export function useGradeSubmission(assignmentId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IGradeSubmissionPayload }) =>
			gradeSubmission(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentSubmissionsKeys.byAssignment(assignmentId),
			});
		},
	});
}
