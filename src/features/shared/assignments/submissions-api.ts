import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import { assignmentSubmissionsKeys } from "./constants";
import type { IAssignmentSubmission } from "./types";

export async function fetchAssignmentSubmissions(
	persona: Persona,
	assignmentId: string,
) {
	const { data } = await axiosInstance.get<IAssignmentSubmission[]>(
		personaPath(persona, `/assignments/${assignmentId}/submissions`),
	);
	return data;
}

export interface IGradeSubmissionPayload {
	score?: number;
	feedback?: string;
	metadata?: Record<string, unknown>;
}

export async function gradeSubmission(
	persona: Persona,
	submissionId: string,
	data: IGradeSubmissionPayload,
) {
	const response = await axiosInstance.patch<IAssignmentSubmission>(
		personaPath(persona, `/assignments/submissions/${submissionId}`),
		data,
	);
	return response.data;
}

export const getAssignmentSubmissionsOptions = (
	persona: Persona,
	assignmentId: string,
) =>
	queryOptions({
		queryKey: assignmentSubmissionsKeys.byAssignment(persona, assignmentId),
		queryFn: () => fetchAssignmentSubmissions(persona, assignmentId),
	});

export function useGradeSubmission(assignmentId: string) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IGradeSubmissionPayload }) =>
			gradeSubmission(persona, id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: assignmentSubmissionsKeys.byAssignment(persona, assignmentId),
			});
		},
	});
}
