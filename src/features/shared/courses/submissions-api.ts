import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "#/lib/api-client";
import type { IResourceSubmission } from "./types";

/**
 * Assignment submissions API, shared by the admin and instructor assignment
 * tabs. The backend authorizes both roles to read and grade.
 */
export const submissionsKeys = {
	all: ["resource-submissions"] as const,
	byAssignment: (resourceId: string) =>
		[...submissionsKeys.all, "by-assignment", resourceId] as const,
};

export async function fetchAssignmentSubmissions(resourceId: string) {
	const { data } = await axiosInstance.get<IResourceSubmission[]>(
		`/resources/${resourceId}/submissions`,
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
	const response = await axiosInstance.patch<IResourceSubmission>(
		`/resources/submissions/${submissionId}`,
		data,
	);
	return response.data;
}

export const getAssignmentSubmissionsOptions = (resourceId: string) =>
	queryOptions({
		queryKey: submissionsKeys.byAssignment(resourceId),
		queryFn: () => fetchAssignmentSubmissions(resourceId),
	});

export function useGradeSubmission(resourceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IGradeSubmissionPayload }) =>
			gradeSubmission(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: submissionsKeys.byAssignment(resourceId),
			});
		},
	});
}
