import axios from "axios";
import { axiosInstance } from "#/lib/api-client";

export type StorageScope = "public" | "private" | "admin";

interface PresignResponse {
	key: string;
	url: string;
	uploadUrl: string;
	expiresIn: number;
}

export interface UploadOptions {
	scope?: StorageScope;
	folder: string;
	onProgress?: (percent: number) => void;
	signal?: AbortSignal;
}

export async function uploadToStorage(
	file: File,
	{ scope = "public", folder, onProgress, signal }: UploadOptions,
): Promise<string> {
	const { data } = await axiosInstance.post<PresignResponse>(
		"/uploads/presign",
		{
			scope,
			folder,
			contentType: file.type || "application/octet-stream",
			fileName: file.name,
			size: file.size,
		},
	);

	await axios.put(data.uploadUrl, file, {
		headers: { "Content-Type": file.type || "application/octet-stream" },
		signal,
		onUploadProgress: (e) => {
			onProgress?.(Math.round((e.loaded * 100) / (e.total || file.size || 1)));
		},
	});

	return data.url;
}
