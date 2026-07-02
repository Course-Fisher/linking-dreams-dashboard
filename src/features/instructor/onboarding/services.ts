import { axiosInstance } from "@/lib/api-client";
import type {
	ICreateProfilePayload,
	IDocument,
	IInstructorProfile,
	IProposeSplitPayload,
	IRespondSplitPayload,
	ISplitOffer,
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

export const fetchDocuments = async () => {
	const { data } = await axiosInstance.get<IDocument[]>(
		"/instructor/dashboard/documents",
	);
	return data;
};

export const uploadDocument = async ({
	file,
	name,
	type,
}: {
	file: File;
	name: string;
	type?: string;
}) => {
	const formData = new FormData();
	formData.append("file", file);
	formData.append("name", name);
	if (type) formData.append("type", type);

	const { data } = await axiosInstance.post<IDocument>(
		"/instructor/onboarding/profile/documents",
		formData,
		{
			headers: { "Content-Type": "multipart/form-data" },
		},
	);
	return data;
};

export const deleteDocument = async (id: number) => {
	const { data } = await axiosInstance.delete(
		`/instructor/onboarding/profile/documents/${id}`,
	);
	return data;
};

export const fetchSplitOffers = async () => {
	const { data } = await axiosInstance.get<ISplitOffer[]>(
		"/instructor/onboarding/split-offers",
	);
	return data;
};

export const proposeSplitOffer = async (payload: IProposeSplitPayload) => {
	const { data } = await axiosInstance.post<ISplitOffer>(
		"/instructor/onboarding/split-offers",
		payload,
	);
	return data;
};

export const respondSplitOffer = async ({
	offerId,
	payload,
}: {
	offerId: number;
	payload: IRespondSplitPayload;
}) => {
	const { data } = await axiosInstance.patch<ISplitOffer>(
		`/instructor/onboarding/split-offers/${offerId}`,
		payload,
	);
	return data;
};
