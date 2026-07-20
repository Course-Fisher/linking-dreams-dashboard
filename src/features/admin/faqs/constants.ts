export const faqsKeys = {
	all: ["admin", "faqs"] as const,
	lists: () => [...faqsKeys.all, "list"] as const,
	list: (params?: Record<string, unknown>) =>
		[...faqsKeys.lists(), params] as const,
	categories: () => [...faqsKeys.all, "categories"] as const,
	detail: (id: number) => [...faqsKeys.all, "detail", id] as const,
};
