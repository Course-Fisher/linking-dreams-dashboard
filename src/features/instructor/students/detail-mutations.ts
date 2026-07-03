import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	createPerformanceRecord,
	type ICreatePerformanceRecordPayload,
} from "./detail-services";

export function useCreatePerformanceRecord(
	studentId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreatePerformanceRecordPayload) =>
			createPerformanceRecord(studentId, data),
		onSuccess: (_result, variables) => {
			queryClient.invalidateQueries({
				queryKey: [
					"instructor",
					"students",
					"detail",
					studentId,
					"performance-report",
					variables.courseId.toString(),
				],
			});
			onSuccessCallback?.();
		},
	});
}
