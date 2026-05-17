import {
	queryOptions,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/api-client";
import type { InstructorOnboardingFormSchema } from "./schema";

export interface IInstructorProfile {
	id: number;
	userId: string;
	bio: string | null;
	qualifications: string | null;
	expertiseAreas: string | null;
	yearsOfExperience: number | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	profileImage: string | null;
	documents: { name: string; url: string }[];
	verificationStatus: "pending" | "approved" | "rejected";
	rejectionReason: string | null;
	verifiedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface ICreateProfilePayload {
	bio: string;
	qualifications?: string;
	expertiseAreas?: string;
	yearsOfExperience?: number;
	socialLinks?: string;
	phoneNumber?: string;
	profileImage?: string;
	documents?: { name: string; url: string }[];
}

export type IUpdateProfilePayload = Partial<ICreateProfilePayload>;

export const onboardingKeys = {
	all: ["instructor", "onboarding"] as const,
	profile: () => [...onboardingKeys.all, "profile"] as const,
};

export const getProfileOptions = () =>
	queryOptions({
		queryKey: onboardingKeys.profile(),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IInstructorProfile>(
				"/instructor/onboarding/profile",
			);
			return data;
		},
	});

export function useGetProfile() {
	return useQuery(getProfileOptions());
}

export function useCreateProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: InstructorOnboardingFormSchema) => {
			const { data } = await axiosInstance.post<{ message: string }>(
				"/instructor/onboarding/profile",
				payload,
			);
			return data;
		},
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message ?? "Failed to create profile");
		},
	});
}

export function useUpdateProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: IUpdateProfilePayload) => {
			const { data } = await axiosInstance.patch<IInstructorProfile>(
				"/instructor/onboarding/profile",
				payload,
			);
			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useSubmitForReview(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			const { data } = await axiosInstance.post<IInstructorProfile>(
				"/instructor/onboarding/profile/submit",
			);
			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
	});
}

export function useResubmitProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: InstructorOnboardingFormSchema) => {
			await axiosInstance.patch("/instructor/onboarding/profile", payload);
			const { data } = await axiosInstance.post<IInstructorProfile>(
				"/instructor/onboarding/profile/submit",
			);
			return data;
		},
		onSuccess: () => {
			toast.success("Profile resubmitted for review");
			queryClient.invalidateQueries({ queryKey: onboardingKeys.profile() });
			options?.onSuccess?.();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message ?? "Failed to resubmit profile");
		},
	});
}
