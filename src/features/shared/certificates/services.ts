import { axiosInstance } from "#/lib/api-client";
import type {
	CertificateFormat,
	ICertificate,
	ICertificateTemplate,
	ICertificateVerification,
	IEligibleStudent,
	IPagedResponse,
} from "./types";

export interface CourseCertificatesParams {
	page?: number;
	limit?: number;
	sortBy?: string;
	sortOrder?: "asc" | "desc";
}

export async function getCourseCertificates(
	courseId: string,
	params?: CourseCertificatesParams,
) {
	const { data } = await axiosInstance.get<IPagedResponse<ICertificate>>(
		`/certificates/course/${courseId}`,
		{ params },
	);
	return data;
}

export async function getAllCertificates() {
	const { data } = await axiosInstance.get<ICertificate[]>("/certificates/all");
	return data;
}

export async function verifyCertificate(uid: string) {
	const { data } = await axiosInstance.get<ICertificateVerification>(
		`/certificates/verify/${uid}`,
	);
	return data;
}

export async function getCertificateTemplate(courseId: string) {
	const { data } = await axiosInstance.get<ICertificateTemplate | null>(
		`/certificates/courses/${courseId}/template`,
	);
	return data;
}

export interface IUpsertCertificateTemplatePayload {
	title: string;
	body: string;
	signatureName?: string;
	signatureTitle?: string;
	accentColor: string;
	isActive: boolean;
	logoFile?: File | null;
	signatureFile?: File | null;
}

export async function upsertCertificateTemplate(
	courseId: string,
	payload: IUpsertCertificateTemplatePayload,
) {
	const { logoFile, signatureFile, ...fields } = payload;
	const formData = new FormData();
	for (const [key, value] of Object.entries(fields)) {
		if (value !== undefined && value !== null) {
			formData.append(key, String(value));
		}
	}
	if (logoFile) formData.append("logo", logoFile);
	if (signatureFile) formData.append("signature", signatureFile);

	const { data } = await axiosInstance.put<ICertificateTemplate>(
		`/certificates/courses/${courseId}/template`,
		formData,
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
}

export async function getEligibleStudents(courseId: string) {
	const { data } = await axiosInstance.get<IEligibleStudent[]>(
		`/certificates/courses/${courseId}/eligible`,
	);
	return data;
}

export async function issueCertificate(courseId: string, studentId: string) {
	const { data } = await axiosInstance.post<ICertificate>(
		`/certificates/courses/${courseId}/students/${studentId}/issue`,
	);
	return data;
}

export async function downloadCertificate(
	uid: string,
	format: CertificateFormat,
	filename = `certificate.${format}`,
) {
	const { data } = await axiosInstance.get<Blob>(
		`/certificates/${uid}/download`,
		{ params: { format }, responseType: "blob" },
	);
	const url = URL.createObjectURL(data);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}
