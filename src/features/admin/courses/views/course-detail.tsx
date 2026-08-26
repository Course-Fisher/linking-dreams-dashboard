"use client";

import { ModulesPage } from "#/features/admin/course-modules/views/modules";
import { getCourseOptions } from "#/features/admin/courses/queries";
import { CoursePreviewButton } from "#/features/admin/courses/views/details";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import { CourseDetailView } from "#/features/shared/courses/views/course-detail-view";

export function CourseDetailPage({ courseId }: { courseId: string }) {
	return (
		<CourseDetailView
			courseId={courseId}
			courseOptions={getCourseOptions(courseId)}
			editTo="/admin/courses/$courseId/edit"
			previewAction={<CoursePreviewButton courseId={courseId} />}
			curriculum={<CourseSectionTab courseId={courseId} />}
			modules={<ModulesPage courseId={courseId} />}
		/>
	);
}
