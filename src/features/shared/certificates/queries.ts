import { queryOptions } from "@tanstack/react-query";
import { certificatesKeys } from "./constants";
import {
	getAllCertificates,
	getCertificateTemplate,
	getCourseCertificates,
	getEligibleStudents,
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

export const getCertificateTemplateOptions = (courseId: string) =>
	queryOptions({
		queryKey: certificatesKeys.template(courseId),
		queryFn: () => getCertificateTemplate(courseId),
		enabled: courseId.length > 0,
	});

export const getEligibleStudentsOptions = (courseId: string) =>
	queryOptions({
		queryKey: certificatesKeys.eligible(courseId),
		queryFn: () => getEligibleStudents(courseId),
		enabled: courseId.length > 0,
	});

export const verifyCertificateOptions = (uid: string) =>
	queryOptions({
		queryKey: certificatesKeys.verify(uid),
		queryFn: () => verifyCertificate(uid),
		enabled: uid.length > 0,
		retry: false,
	});
