export const financeKeys = {
	all: ["finance"] as const,
	instructors: () => [...financeKeys.all, "instructors"] as const,
	instructor: (instructorId: string) =>
		[...financeKeys.all, "instructor", instructorId] as const,
	overview: () => [...financeKeys.all, "overview"] as const,
	settlements: (instructorId?: string) =>
		[...financeKeys.all, "settlements", instructorId] as const,
	daybook: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "daybook", params] as const,
	ledger: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "ledger", params] as const,
};
