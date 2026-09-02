"use client";

import { ModulesPage } from "#/features/admin/course-modules/views/modules";
import { getCourseOptions } from "#/features/admin/courses/queries";
import { CourseDetailView } from "#/features/shared/courses/views/course-detail-view";

export function CourseDetailPage({ courseId }: { courseId: string }) {
	return (
		<CourseDetailView
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			editTo="/admin/courses/$courseId/edit"
			modules={<ModulesPage courseId={courseId} readOnly />}
		/>
	);
}
