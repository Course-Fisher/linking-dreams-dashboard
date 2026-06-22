import { axiosInstance } from "@/lib/api-client";
import type {
	ICreateProfilePayload,
	IInstructorProfile,
	IUpdateProfilePayload,
} from "./types";

export interface IProfileDocumentFile {
	file: File;
	label: string;
}

export const fetchProfile = async () => {
	const { data } = await axiosInstance.get<IInstructorProfile>(
		"/instructor/onboarding/profile",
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

export const createProfile = async (
	payload: ICreateProfilePayload,
	files: IProfileDocumentFile[] = [],
) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		"/instructor/onboarding/profile",
		buildProfileFormData(payload, files),
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
};

export const updateProfile = async (
	payload: IUpdateProfilePayload,
	files: IProfileDocumentFile[] = [],
) => {
	const { data } = await axiosInstance.patch<IInstructorProfile>(
		"/instructor/onboarding/profile",
		buildProfileFormData(payload, files),
		{ headers: { "Content-Type": "multipart/form-data" } },
	);
	return data;
};
