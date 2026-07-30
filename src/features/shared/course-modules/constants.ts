type Id = string | number;
const id = (value: Id) => String(value);

export const courseModulesKeys = {
	all: ["course-modules"] as const,
	lists: (courseId: Id) =>
		[...courseModulesKeys.all, "list", id(courseId)] as const,
	detail: (moduleId: Id) =>
		[...courseModulesKeys.all, "detail", id(moduleId)] as const,
	matrix: (courseId: Id) =>
		[...courseModulesKeys.all, "matrix", id(courseId)] as const,
	bundles: (courseId: Id) =>
		[...courseModulesKeys.all, "bundles", id(courseId)] as const,
	offerResponses: (moduleId: Id) =>
		[...courseModulesKeys.all, "offer-responses", id(moduleId)] as const,
};
