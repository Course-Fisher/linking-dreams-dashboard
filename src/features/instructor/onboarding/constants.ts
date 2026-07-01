export const onboardingKeys = {
	all: ["instructor", "onboarding"] as const,
	profile: () => [...onboardingKeys.all, "profile"] as const,
	splitOffers: () => [...onboardingKeys.all, "split-offers"] as const,
};

export const instructorDocumentsKeys = {
	all: ["instructor", "documents"] as const,
	list: () => [...instructorDocumentsKeys.all, "list"] as const,
};
