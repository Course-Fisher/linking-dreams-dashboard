import {
	createCoupon,
	deleteCoupon,
	updateCoupon,
} from "#/features/admin/coupons/services";
import type {
	ICreateCouponPayload,
	IUpdateCouponPayload,
} from "#/features/admin/coupons/types";

// These return config objects for useMutation() — call as: useMutation(useCreateCoupon(onSuccess))
export const useCreateCoupon = (onSuccess?: () => void) => ({
	mutationFn: (payload: ICreateCouponPayload) => createCoupon(payload),
	onSuccess,
});

export const useUpdateCoupon = (onSuccess?: () => void) => ({
	mutationFn: ({
		id,
		payload,
	}: {
		id: number;
		payload: IUpdateCouponPayload;
	}) => updateCoupon({ id, payload }),
	onSuccess,
});

export const useDeleteCoupon = (onSuccess?: () => void) => ({
	mutationFn: (id: number) => deleteCoupon(id),
	onSuccess,
});
