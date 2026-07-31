import { getCourseOptions } from "#/features/admin/courses/queries";
import { CoursePreviewButton } from "#/features/admin/courses/views/details";
import { CourseOverviewView } from "#/features/shared/courses/views/course-overview";

export function CourseOverviewPage({ courseId }: { courseId: string }) {
	return (
		<CourseOverviewView
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			editTo="/admin/courses/$courseId/edit"
			previewAction={<CoursePreviewButton courseId={courseId} />}
		/>
	);
}
