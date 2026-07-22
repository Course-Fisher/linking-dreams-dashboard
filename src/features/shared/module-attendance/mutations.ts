import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { moduleAttendanceKeys } from "./constants";
import type { IMarkModuleAttendancePayload } from "./services";
import { markModuleAttendance } from "./services";

export function useMarkModuleAttendance(moduleId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (records: IMarkModuleAttendancePayload[]) =>
			markModuleAttendance(moduleId, records),
		onSuccess: () => {
			toast.success("Attendance updated");
			queryClient.invalidateQueries({
				queryKey: moduleAttendanceKeys.roster(moduleId),
			});
		},
	});
}
