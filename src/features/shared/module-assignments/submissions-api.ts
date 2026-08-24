import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import { moduleAssignmentSubmissionsKeys } from "./constants";
import type { IModuleAssignmentSubmission } from "./types";

export async function fetchModuleAssignmentSubmissions(
	persona: Persona,
	assignmentId: string,
) {
	const { data } = await axiosInstance.get<IModuleAssignmentSubmission[]>(
		personaPath(persona, `/module-assignments/${assignmentId}/submissions`),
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
	persona: Persona,
	submissionId: string,
	data: IGradeModuleSubmissionPayload,
) {
	const response = await axiosInstance.patch<IModuleAssignmentSubmission>(
		personaPath(persona, `/module-assignment-submissions/${submissionId}`),
		data,
	);
	return response.data;
}

export const getModuleAssignmentSubmissionsOptions = (
	persona: Persona,
	assignmentId: string,
) =>
	queryOptions({
		queryKey: moduleAssignmentSubmissionsKeys.byAssignment(
			persona,
			assignmentId,
		),
		queryFn: () => fetchModuleAssignmentSubmissions(persona, assignmentId),
	});

export const getMyModuleAssignmentSubmissionsOptions = (courseId: string) =>
	queryOptions({
		queryKey: moduleAssignmentSubmissionsKeys.mineByCourse(courseId),
		queryFn: () => fetchMyModuleAssignmentSubmissions(courseId),
		enabled: courseId.length > 0,
	});

export function useGradeModuleSubmission(assignmentId: string) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IGradeModuleSubmissionPayload;
		}) => gradeModuleSubmission(persona, id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAssignmentSubmissionsKeys.byAssignment(
					persona,
					assignmentId,
				),
			});
		},
	});
}
