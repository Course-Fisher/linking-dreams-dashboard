import { queryOptions } from "@tanstack/react-query";
import type { IDocument } from "#/features/instructor/documents/types";
import { axiosInstance } from "@/lib/api-client";

export const instructorDocumentsKeys = {
	all: ["instructor", "documents"] as const,
	list: () => [...instructorDocumentsKeys.all, "list"] as const,
};

export const getDocumentsOptions = () => {
	return queryOptions({
		queryKey: instructorDocumentsKeys.list(),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IDocument[]>(
				"/instructor/dashboard/documents",
			);
			return data;
		},
	});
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
