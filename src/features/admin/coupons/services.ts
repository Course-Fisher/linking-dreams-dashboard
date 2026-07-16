import { axiosInstance } from "#/lib/api-client";
import type {
	ICoupon,
	ICreateCouponPayload,
	IPagedResponse,
	IUpdateCouponPayload,
} from "./types";

export const fetchCoupons = async (
	filters: { isActive?: boolean; search?: string } | undefined,
	pageParam: number,
) => {
	const { data } = await axiosInstance.get<IPagedResponse<ICoupon>>(
		"/coupons",
		{ params: { ...filters, page: pageParam, limit: 10 } },
	);
	return data;
};

export const createCoupon = async (payload: ICreateCouponPayload) => {
	const { data } = await axiosInstance.post<ICoupon>("/coupons", payload);
	return data;
};

export const updateCoupon = async ({
	id,
	payload,
}: {
	id: number;
	payload: IUpdateCouponPayload;
}) => {
	const { data } = await axiosInstance.patch<ICoupon>(
		`/coupons/${id}`,
		payload,
	);
	return data;
};

export const deleteCoupon = async (id: number) => {
	await axiosInstance.delete(`/coupons/${id}`);
};
