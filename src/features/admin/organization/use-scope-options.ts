import { useQuery } from "@tanstack/react-query";
import { getCoursesPageOptions } from "#/features/admin/courses/queries";
import { getAdminOnboardingProfilesPageOptions } from "#/features/admin/instructors/queries";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import type { ScopeOptionSources } from "#/features/shared/organization/components/scope-fields";

const PICKER_LIMIT = 200;

export function useScopeOptions(enabled: boolean): ScopeOptionSources {
	const { data: categories, isLoading: categoriesLoading } = useQuery({
		...getCategoriesOptions(),
		enabled,
	});
	const { data: courses, isLoading: coursesLoading } = useQuery({
		...getCoursesPageOptions({ limit: PICKER_LIMIT }),
		enabled,
	});
	const { data: instructors, isLoading: instructorsLoading } = useQuery({
		...getAdminOnboardingProfilesPageOptions({ limit: PICKER_LIMIT }, 1),
		enabled,
	});

	return {
		categories: (categories ?? []).map((category) => ({
			value: category.id,
			label: category.title,
		})),
		courses: (courses?.data ?? []).map((course) => ({
			value: Number(course.id),
			label: course.title,
		})),
		instructors: (instructors?.data ?? []).map((profile) => ({
			value: profile.userId,
			label: profile.user.name,
			hint: profile.user.email,
		})),
		isLoading: categoriesLoading || coursesLoading || instructorsLoading,
	};
}
