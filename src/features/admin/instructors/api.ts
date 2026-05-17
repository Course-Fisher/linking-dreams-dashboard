import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";

export interface IAdminInstructorDocument {
	id: number;
	profileId: number;
	name: string;
	url: string;
	type: string;
	cloudinaryPublicId: string | null;
	createdAt: string;
	updatedAt: string;
	downloadUrl: string;
}

export interface IAdminInstructorProfile {
	id: number;
	userId: string;
	bio: string | null;
	qualifications: string | null;
	expertiseAreas: string | null;
	yearsOfExperience: number | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	profileImage: string;
	documents: IAdminInstructorDocument[];
	verificationStatus: "pending" | "approved" | "rejected";
	rejectionReason: string | null;
	verifiedAt: string | null;
	createdAt: string;
	updatedAt: string;
	user: {
		name: string
		email: string
	}
}

export interface IReviewPayload {
	action: "approve" | "reject";
	reason?: string;
}

export const adminOnboardingKeys = {
	all: ["admin", "instructor-onboarding"] as const,
	profiles: (params?: Record<string, unknown>) =>
		[...adminOnboardingKeys.all, "profiles", params] as const,
	profile: (id: number) => [...adminOnboardingKeys.all, "profile", id] as const,
};

export const getAdminInstructorProfileOptions = (id: number) => {
	return queryOptions({
		queryKey: adminOnboardingKeys.profile(id),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IAdminInstructorProfile>(
				`admin/instructor/onboarding/profiles/${id}`,
			);
			return data;
		},
	});
};

export const getAdminOnboardingProfilesOptions = (params?: {
	status?: string;
	cursor?: string;
	limit?: number;
}) => {
	return queryOptions({
		queryKey: adminOnboardingKeys.profiles(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<IAdminInstructorProfile>
			>("admin/instructor/onboarding/profiles", { params });
			return data;
		},
	});
};

export function useReviewProfile(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			id,
			payload,
		}: {
			id: number;
			payload: IReviewPayload;
		}) => {
			const { data } = await axiosInstance.patch<IAdminInstructorProfile>(
				`admin/instructor/onboarding/profiles/${id}/review`,
				payload,
			);
			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: adminOnboardingKeys.profiles(),
			});
			options?.onSuccess?.();
		},
	});
}
