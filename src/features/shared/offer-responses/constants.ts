export const offerResponsesKeys = {
	all: ["offer-responses"] as const,
	list: (viewerRole: string, params?: Record<string, unknown>) =>
		[...offerResponsesKeys.all, viewerRole, params ?? {}] as const,
};
