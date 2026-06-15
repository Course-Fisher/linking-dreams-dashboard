export const instructorDocumentsKeys = {
	all: ["instructor", "documents"] as const,
	list: () => [...instructorDocumentsKeys.all, "list"] as const,
};
