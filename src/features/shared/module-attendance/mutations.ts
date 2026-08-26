import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { moduleAttendanceKeys } from "./constants";
import type { IMarkModuleAttendancePayload } from "./services";
import { markModuleAttendance } from "./services";

export function useMarkModuleAttendance(moduleId: string) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (records: IMarkModuleAttendancePayload[]) =>
			markModuleAttendance(persona, moduleId, records),
		onSuccess: () => {
			toast.success("Attendance updated");
			queryClient.invalidateQueries({
				queryKey: moduleAttendanceKeys.roster(persona, moduleId),
			});
		},
	});
}
