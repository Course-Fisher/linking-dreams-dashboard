export const coursesKeys = {
	all: ["instructor", "courses"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "list", params] as const,
	dashboard: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "dashboard", params] as const,
	detail: (id: string) => [...coursesKeys.all, "detail", id] as const,
};

export const sectionsKeys = {
	all: ["instructor", "sections"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...sectionsKeys.all, "list", courseId, params] as const,
	detail: (courseId: string, id: string) =>
		[...sectionsKeys.all, "detail", courseId, id] as const,
};

export const lessonsKeys = {
	all: ["instructor", "lessons"] as const,
	lists: (sectionId: string, params?: Record<string, unknown>) =>
		[...lessonsKeys.all, "list", sectionId, params] as const,
	detail: (id: string) => [...lessonsKeys.all, "detail", id] as const,
};

export const resourcesKeys = {
	all: ["instructor", "resources"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...resourcesKeys.all, "list", courseId, params] as const,
	sectionLists: (sectionId: string, params?: Record<string, unknown>) =>
		[...resourcesKeys.all, "section-list", sectionId, params] as const,
	studentLists: (studentId: string, params?: Record<string, unknown>) =>
		[...resourcesKeys.all, "student-list", studentId, params] as const,
	detail: (id: string) => [...resourcesKeys.all, "detail", id] as const,
};

export const wishlistsKeys = {
	all: ["instructor", "wishlists"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...wishlistsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...wishlistsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...wishlistsKeys.all, "detail", id] as const,
};

export const reviewsKeys = {
	all: ["instructor", "reviews"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...reviewsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...reviewsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...reviewsKeys.all, "detail", id] as const,
};

export const announcementsKeys = {
	all: ["instructor", "announcements"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", courseId, params] as const,
	sectionLists: (sectionId: string, params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "section-list", sectionId, params] as const,
	detail: (id: string) => [...announcementsKeys.all, "detail", id] as const,
};
