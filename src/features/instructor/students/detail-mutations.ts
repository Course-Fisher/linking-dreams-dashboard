import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { getStudentPerformanceReportOptions } from "#/features/shared/students/queries";
import {
	createPerformanceRecord,
	type ICreatePerformanceRecordPayload,
} from "./detail-services";

export function useCreatePerformanceRecord(
	studentId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreatePerformanceRecordPayload) =>
			createPerformanceRecord(studentId, data),
		onSuccess: (_result, variables) => {
			queryClient.invalidateQueries({
				queryKey: getStudentPerformanceReportOptions(
					persona,
					studentId,
					variables.courseId.toString(),
				).queryKey,
			});
			onSuccessCallback?.();
		},
	});
}
