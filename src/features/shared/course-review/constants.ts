import type { Persona } from "#/lib/persona";

export const courseReviewKeys = {
	all: ["course-review"] as const,
	thread: (persona: Persona, courseId: string) =>
		[...courseReviewKeys.all, persona, "thread", courseId] as const,
};
