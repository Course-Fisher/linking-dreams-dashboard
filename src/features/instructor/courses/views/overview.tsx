import { ModulesPage } from "#/features/instructor/course-modules/views/modules";
import { getCourseOptions } from "#/features/instructor/courses/queries";
import { CourseDetailView } from "#/features/shared/courses/views/course-detail-view";

export function CourseOverviewPage({ courseId }: { courseId: string }) {
	return (
		<CourseDetailView
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			editTo="/instructor/courses/$courseId/edit"
			modules={<ModulesPage courseId={courseId} readOnly />}
		/>
	);
}
