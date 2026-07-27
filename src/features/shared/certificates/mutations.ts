import { useMutation, useQueryClient } from "@tanstack/react-query";
import { certificatesKeys } from "./constants";
import {
	type IUpsertCertificateTemplatePayload,
	issueCertificate,
	upsertCertificateTemplate,
} from "./services";

export function useUpsertCertificateTemplate(
	courseId: string,
	onSuccess?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IUpsertCertificateTemplatePayload) =>
			upsertCertificateTemplate(courseId, payload),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: certificatesKeys.template(courseId),
			});
			queryClient.invalidateQueries({
				queryKey: certificatesKeys.eligible(courseId),
			});
			onSuccess?.();
		},
	});
}

export function useIssueCertificate(courseId: string, onSuccess?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (studentId: string) => issueCertificate(courseId, studentId),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: certificatesKeys.eligible(courseId),
			});
			queryClient.invalidateQueries({
				queryKey: certificatesKeys.listByCourse(courseId),
			});
			onSuccess?.();
		},
	});
}
