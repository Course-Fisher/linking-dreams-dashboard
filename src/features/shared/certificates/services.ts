import { axiosInstance } from "#/lib/api-client";
import type { ICertificate, ICertificateVerification } from "./types";

export async function getCourseCertificates(courseId: string) {
	const { data } = await axiosInstance.get<ICertificate[]>(
		`/certificates/course/${courseId}`,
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
