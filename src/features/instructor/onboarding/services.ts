import { axiosInstance } from "@/lib/api-client";
import type { IDocumentTypeSpec, IOption } from "./onboarding-fields";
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
		if (value === undefined || value === null) continue;

		if (Array.isArray(value)) {
			formData.append(key, JSON.stringify(value));
			continue;
		}

		if (value === "") continue;
		formData.append(key, String(value));
	}
	for (const { file, label } of files) {
		formData.append("documents", file);
		formData.append("documentLabels", label || file.name);
	}
	return formData;
}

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
	const { data } = await axiosInstance.get<IDocument[]>(
		"/instructor-profiles/me/documents",
	);
	return data;
};

export const syncIdentityDocument = async (payload: {
	idType: string;
	idNumber: string;
	metadata: Record<string, string>;
	frontUrl: string;
	backUrl?: string;
}) => {
	const { data } = await axiosInstance.put<IDocument>(
		"/instructor-profiles/me/documents/identity",
		payload,
	);
	return data;
};

export const uploadDocument = async ({
	file,
	name,
	documentType,
	metadata,
}: {
	file?: File;
	name: string;
	documentType: DocumentType;
	metadata?: Record<string, unknown>;
}) => {
	const formData = new FormData();
	if (file) formData.append("file", file);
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

export const updateDocument = async ({
	id,
	name,
	metadata,
}: {
	id: number;
	name?: string;
	metadata?: Record<string, unknown>;
}) => {
	const { data } = await axiosInstance.patch<IDocument>(
		`/instructor-profiles/me/documents/${id}`,
		{ name, metadata },
	);
	return data;
};

export const deleteDocument = async (id: number) => {
	const { data } = await axiosInstance.delete(
		`/instructor-profiles/me/documents/${id}`,
	);
	return data;
};

export interface IOnboardingOptions {
	genders: IOption[];
	teachingLevels: IOption[];
	teachingLanguages: IOption[];
	teachingModes: IOption[];
	qualifications: IOption[];
	subjects: IOption[];
	skills: IOption[];
	timeSlots: IOption[];
	timeCommitments: IOption[];
	documentTypes: IDocumentTypeSpec[];
}

export const fetchOnboardingOptions = async () => {
	const { data } = await axiosInstance.get<IOnboardingOptions>(
		"/instructor-profiles/options",
	);
	return data;
};
