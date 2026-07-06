import {
	getCourseOptions,
	getCourseReviewsOptions,
	getLessonsOptions,
	getSectionsOptions,
} from "#/features/instructor/courses/queries";
import { CourseDetailsView } from "#/features/shared/courses/views/details";

export function CourseDetailsPage({ courseId }: { courseId: string }) {
	return (
		<CourseDetailsView
			courseOptions={getCourseOptions(courseId)}
			sectionsOptions={getSectionsOptions(courseId)}
			reviewsOptions={getCourseReviewsOptions(courseId)}
			lessonsOptions={getLessonsOptions}
			listRoute="/instructor/courses"
		/>
	);
}
