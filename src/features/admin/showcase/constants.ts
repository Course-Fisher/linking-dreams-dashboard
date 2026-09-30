export const showcaseKeys = {
	all: ["showcase"] as const,
	rails: () => [...showcaseKeys.all, "rails"] as const,
};
