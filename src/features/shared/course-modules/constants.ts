import type { Persona } from "#/lib/persona";

type Id = string | number;
const id = (value: Id) => String(value);

export const courseModulesKeys = {
	all: ["course-modules"] as const,
	lists: (persona: Persona, courseId: Id) =>
		[...courseModulesKeys.all, persona, "list", id(courseId)] as const,
	detail: (persona: Persona, moduleId: Id) =>
		[...courseModulesKeys.all, persona, "detail", id(moduleId)] as const,
	matrix: (persona: Persona, courseId: Id) =>
		[...courseModulesKeys.all, persona, "matrix", id(courseId)] as const,
	bundles: (persona: Persona, courseId: Id) =>
		[...courseModulesKeys.all, persona, "bundles", id(courseId)] as const,
	offerResponses: (persona: Persona, moduleId: Id) =>
		[
			...courseModulesKeys.all,
			persona,
			"offer-responses",
			id(moduleId),
		] as const,
};
