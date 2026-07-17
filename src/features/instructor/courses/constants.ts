type Id = string | number;
const id = (value: Id) => String(value);

export const coursesKeys = {
	all: ["instructor", "courses"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "list", params] as const,
	dashboard: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "dashboard", params] as const,
	detail: (courseId: Id) =>
		[...coursesKeys.all, "detail", id(courseId)] as const,
};

export const sectionsKeys = {
	all: ["instructor", "sections"] as const,
	lists: (courseId: Id, params?: Record<string, unknown>) =>
		[...sectionsKeys.all, "list", id(courseId), params] as const,
	detail: (courseId: Id, sectionId: Id) =>
		[...sectionsKeys.all, "detail", id(courseId), id(sectionId)] as const,
};

export const lessonsKeys = {
	all: ["instructor", "lessons"] as const,
	lists: (sectionId: Id, params?: Record<string, unknown>) =>
		[...lessonsKeys.all, "list", id(sectionId), params] as const,
	detail: (lessonId: Id) =>
		[...lessonsKeys.all, "detail", id(lessonId)] as const,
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
