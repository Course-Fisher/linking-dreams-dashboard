import { axiosInstance } from "#/lib/api-client";
import type {
	IAdvertisement,
	ICreateAdvertisementPayload,
	IUpdateAdvertisementPayload,
} from "./types";

export const useCreateAdvertisement = (onSuccess?: () => void) => ({
	mutationFn: async (payload: ICreateAdvertisementPayload) => {
		const { data } = await axiosInstance.post<IAdvertisement>(
			"/advertisements",
			payload,
		);
		return data;
	},
	onSuccess,
});

export const useUpdateAdvertisement = (onSuccess?: () => void) => ({
	mutationFn: async ({
		id,
		payload,
	}: {
		id: number;
		payload: IUpdateAdvertisementPayload;
	}) => {
		const { data } = await axiosInstance.patch<IAdvertisement>(
			`/advertisements/${id}`,
			payload,
		);
		return data;
	},
	onSuccess,
});

export const useDeleteAdvertisement = (onSuccess?: () => void) => ({
	mutationFn: async (id: number) => {
		await axiosInstance.delete(`/advertisements/${id}`);
	},
	onSuccess,
});
