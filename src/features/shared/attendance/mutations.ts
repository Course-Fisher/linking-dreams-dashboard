import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { attendanceKeys } from "./constants";
import type { ICreateSessionPayload, IUpdateSessionPayload } from "./schema";
import {
	createSession,
	deleteSession,
	markAttendance,
	updateSession,
} from "./services";

export function useCreateSession(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: ICreateSessionPayload) =>
			createSession(courseId, payload),
		onSuccess: () => {
			toast.success("Session created");
			queryClient.invalidateQueries({
				queryKey: attendanceKeys.listByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateSession(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: IUpdateSessionPayload;
		}) => updateSession(id, payload),
		onSuccess: () => {
			toast.success("Session updated");
			queryClient.invalidateQueries({
				queryKey: attendanceKeys.listByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteSession(courseId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteSession(id),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: attendanceKeys.listByCourse(courseId),
			});
		},
	});
}

export function useMarkAttendance(
	sessionId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (records: { studentId: string; status: string }[]) =>
			markAttendance(sessionId, records),
		onSuccess: () => {
			toast.success("Attendance saved");
			queryClient.invalidateQueries({
				queryKey: attendanceKeys.roster(sessionId),
			});
			onSuccessCallback?.();
		},
	});
}
