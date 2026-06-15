export const onboardingKeys = {
	all: ["instructor", "onboarding"] as const,
	profile: () => [...onboardingKeys.all, "profile"] as const,
};
