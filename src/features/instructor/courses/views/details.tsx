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
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			sectionsOptions={getSectionsOptions(courseId)}
			reviewsOptions={getCourseReviewsOptions(courseId)}
			lessonsOptions={getLessonsOptions}
			editRoute="/instructor/courses/$courseId/edit"
			listRoute="/instructor/courses"
			viewerRole="instructor"
		/>
	);
}
