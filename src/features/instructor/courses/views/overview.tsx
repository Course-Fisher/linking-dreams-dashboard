import { getCourseOptions } from "#/features/instructor/courses/queries";
import { CoursePreviewButton } from "#/features/instructor/courses/views/details";
import { CourseOverviewView } from "#/features/shared/courses/views/course-overview";

export function CourseOverviewPage({ courseId }: { courseId: string }) {
	return (
		<CourseOverviewView
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			editTo="/instructor/courses/$courseId/edit"
			previewAction={<CoursePreviewButton courseId={courseId} />}
		/>
	);
}
