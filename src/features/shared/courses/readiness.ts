export type ReadinessNavKey =
	| "info"
	| "details"
	| "media"
	| "pricing"
	| "curriculum";

export interface ReadinessCheck {
	label: string;
	navKey: ReadinessNavKey;
	done: boolean;
}

export interface ReadinessInput {
	title: string;
	description?: string;
	categoryId?: number;
	category?: unknown;
	thumbnail?: string;
	isFree: boolean;
	price: number;
	sectionsCount?: number;
}

const SETUP_TRACK: ReadinessNavKey[] = [
	"info",
	"details",
	"media",
	"pricing",
	"curriculum",
];

export function courseReadinessChecks(
	course: ReadinessInput,
): ReadinessCheck[] {
	return [
		{ label: "Title", navKey: "info", done: course.title.length > 0 },
		{ label: "Description", navKey: "info", done: !!course.description },
		{
			label: "Category",
			navKey: "details",
			done: course.categoryId != null || course.category != null,
		},
		{ label: "Thumbnail", navKey: "media", done: !!course.thumbnail },
		{
			label: "Pricing",
			navKey: "pricing",
			done: course.isFree || course.price > 0,
		},
		{
			label: "Curriculum",
			navKey: "curriculum",
			done: (course.sectionsCount ?? 0) > 0,
		},
	];
}

export interface CourseReadiness {
	checks: ReadinessCheck[];
	completed: number;
	total: number;
	percent: number;
	isComplete: boolean;
	nextKey?: ReadinessNavKey;
	missing: string[];
}

export function courseReadiness(course: ReadinessInput): CourseReadiness {
	const checks = courseReadinessChecks(course);
	const completed = checks.filter((check) => check.done).length;

	const nextKey = SETUP_TRACK.find((key) => {
		const steps = checks.filter((check) => check.navKey === key);
		return steps.length > 0 && !steps.every((check) => check.done);
	});

	return {
		checks,
		completed,
		total: checks.length,
		percent: Math.round((completed / checks.length) * 100),
		isComplete: completed === checks.length,
		nextKey,
		missing: checks.filter((check) => !check.done).map((check) => check.label),
	};
}
