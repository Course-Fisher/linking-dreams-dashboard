import { ModulesPage } from "#/features/instructor/course-modules/views/modules";
import { getCourseOptions } from "#/features/instructor/courses/queries";
import { CoursePreviewButton } from "#/features/instructor/courses/views/details";
import { CourseSectionTab } from "#/features/instructor/courses/views/tabs/sections";
import { CourseDetailView } from "#/features/shared/courses/views/course-detail-view";

export function CourseOverviewPage({ courseId }: { courseId: string }) {
	return (
		<CourseDetailView
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			editTo="/instructor/courses/$courseId/edit"
			previewAction={<CoursePreviewButton courseId={courseId} />}
			curriculum={<CourseSectionTab courseId={courseId} />}
			modules={<ModulesPage courseId={courseId} />}
		/>
	);
}
