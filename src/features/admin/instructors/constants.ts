export const adminOnboardingKeys = {
	all: ["admin", "instructor-onboarding"] as const,
	profiles: (params?: Record<string, unknown>) =>
		[...adminOnboardingKeys.all, "profiles", params] as const,
	profile: (id: number) => [...adminOnboardingKeys.all, "profile", id] as const,
	splitOffers: (profileId: number) =>
		[...adminOnboardingKeys.all, "split-offers", profileId] as const,
};
