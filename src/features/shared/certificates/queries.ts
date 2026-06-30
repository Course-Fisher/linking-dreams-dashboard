import { queryOptions } from "@tanstack/react-query";
import { certificatesKeys } from "./constants";
import {
	getAllCertificates,
	getCourseCertificates,
	verifyCertificate,
} from "./services";

export const getCourseCertificatesOptions = (courseId: string) =>
	queryOptions({
		queryKey: certificatesKeys.listByCourse(courseId),
		queryFn: () => getCourseCertificates(courseId),
	});

export const getAllCertificatesOptions = () =>
	queryOptions({
		queryKey: certificatesKeys.listAll(),
		queryFn: () => getAllCertificates(),
	});

export const verifyCertificateOptions = (uid: string) =>
	queryOptions({
		queryKey: certificatesKeys.verify(uid),
		queryFn: () => verifyCertificate(uid),
		enabled: uid.length > 0,
		retry: false,
	});
