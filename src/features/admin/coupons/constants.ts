export const couponsKeys = {
	all: ["coupons"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...couponsKeys.all, "list", filters] as const,
	detail: (id: number) => [...couponsKeys.all, "detail", id] as const,
};
