import { axiosInstance } from "@/lib/api-client";
import type {
	DocumentType,
	ICreateProfilePayload,
	IDocument,
	IInstructorProfile,
	IUpdateProfilePayload,
} from "./types";

export interface IProfileDocumentFile {
	file: File;
	label: string;
}

export const fetchProfile = async () => {
	const { data } = await axiosInstance.get<IInstructorProfile>(
		"/instructor-profiles/me",
	);
	return data;
};

function buildProfileFormData(
	payload: ICreateProfilePayload | IUpdateProfilePayload,
	files: IProfileDocumentFile[],
) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(payload)) {
		if (value !== undefined && value !== null && value !== "") {
			formData.append(key, String(value));
		}
	}
	for (const { file, label } of files) {
		formData.append("documents", file);
		formData.append("documentLabels", label || file.name);
	}
	return formData;
}

/** Starts the onboarding draft, or returns the existing one when resuming. */
export const createProfile = async (
	payload: ICreateProfilePayload,
	files: IProfileDocumentFile[] = [],
) => {
	const { data } = await axiosInstance.post<IInstructorProfile>(
		"/instructor-profiles/me",
		buildProfileFormData(payload, files),
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
};

/**
 * Hands the finished draft to staff review. Separate from `updateProfile` so
 * saving wizard progress can never submit by accident.
 */
export const submitProfile = async () => {
	const { data } = await axiosInstance.post<{ message: string }>(
		"/instructor-profiles/me/submit",
	);
	return data;
};

export const updateProfile = async (
	payload: IUpdateProfilePayload,
	files: IProfileDocumentFile[] = [],
) => {
	const { data } = await axiosInstance.patch<IInstructorProfile>(
		"/instructor-profiles/me",
		buildProfileFormData(payload, files),
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
};

export const fetchDocuments = async () => {
	const { data } = await axiosInstance.get<IDocument[]>("/dashboard/documents");
	return data;
};

export const uploadDocument = async ({
	file,
	name,
	documentType,
	metadata,
}: {
	file: File;
	name: string;
	documentType: DocumentType;
	metadata?: Record<string, unknown>;
}) => {
	const formData = new FormData();
	formData.append("file", file);
	formData.append("name", name);
	formData.append("documentType", documentType);
	if (metadata) formData.append("metadata", JSON.stringify(metadata));

	const { data } = await axiosInstance.post<IDocument>(
		"/instructor-profiles/me/documents",
		formData,
		{
			headers: { "Content-Type": "multipart/form-data" },
		},
	);
	return data;
};

export const deleteDocument = async (id: number) => {
	const { data } = await axiosInstance.delete(
		`/instructor-profiles/me/documents/${id}`,
	);
	return data;
};
