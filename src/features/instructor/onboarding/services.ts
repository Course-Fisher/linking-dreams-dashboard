import { axiosInstance } from "@/lib/api-client";
import type { InstructorOnboardingFormSchema } from "./schema";
import type {
	IInstructorProfile,
	IUpdateProfilePayload,
} from "./types";

export const fetchProfile = async () => {
	const { data } = await axiosInstance.get<IInstructorProfile>(
		"/instructor/onboarding/profile",
	);
	return data;
};

export const createProfile = async (payload: InstructorOnboardingFormSchema) => {
	const { data } = await axiosInstance.post<{ message: string }>(
		"/instructor/onboarding/profile",
		payload,
	);
	return data;
};

export const updateProfile = async (payload: IUpdateProfilePayload) => {
	const { data } = await axiosInstance.patch<IInstructorProfile>(
		"/instructor/onboarding/profile",
		payload,
	);
	return data;
};

export const submitForReview = async () => {
	const { data } = await axiosInstance.post<IInstructorProfile>(
		"/instructor/onboarding/profile/submit",
	);
	return data;
};
