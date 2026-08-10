import type { IRoleScope } from "./types";

export const EMPTY_SCOPE: IRoleScope = {
	categoryIds: [],
	instructorIds: [],
	courseIds: [],
};

export const isNarrowed = (scope?: IRoleScope | null) =>
	!!scope &&
	(scope.categoryIds.length > 0 ||
		scope.instructorIds.length > 0 ||
		scope.courseIds.length > 0);

function shrank<T>(previous: T[], next: T[]): boolean {
	return previous.some((value) => !next.includes(value));
}

export function applyCategories(
	scope: IRoleScope,
	categoryIds: number[],
): IRoleScope {
	return shrank(scope.categoryIds, categoryIds)
		? { categoryIds, instructorIds: [], courseIds: [] }
		: { ...scope, categoryIds };
}

export function applyInstructors(
	scope: IRoleScope,
	instructorIds: string[],
): IRoleScope {
	return shrank(scope.instructorIds, instructorIds)
		? { ...scope, instructorIds, courseIds: [] }
		: { ...scope, instructorIds };
}

export function applyCourses(
	scope: IRoleScope,
	courseIds: number[],
): IRoleScope {
	return { ...scope, courseIds };
}

export function summariseScope(
	scope: IRoleScope | null | undefined,
): string | null {
	if (!scope) return null;

	const levels: string[] = [];
	if (scope.categoryIds.length > 0) {
		levels.push(
			`${scope.categoryIds.length} categor${
				scope.categoryIds.length === 1 ? "y" : "ies"
			}`,
		);
	}
	if (scope.instructorIds.length > 0) {
		levels.push(
			`${scope.instructorIds.length} instructor${
				scope.instructorIds.length === 1 ? "" : "s"
			}`,
		);
	}
	levels.push(
		scope.courseIds.length > 0
			? `${scope.courseIds.length} course${
					scope.courseIds.length === 1 ? "" : "s"
				}`
			: "all their courses",
	);

	if (levels.length === 1 && scope.courseIds.length === 0) {
		return "No courses, every target in this role's scope has been deleted.";
	}

	return levels.join(" → ");
}
