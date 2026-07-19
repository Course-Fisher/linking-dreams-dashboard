"use client";

import { Card, CardContent } from "#/components/ui/card";
import { LessonAnnouncementsTab } from "#/features/admin/courses/views/tabs/announcements";
import { LessonAssignmentsTab } from "#/features/admin/courses/views/tabs/assignments";
import { LessonResourcesTab } from "#/features/admin/courses/views/tabs/resources";

export function LessonContentSections({
	lessonId,
	courseId,
	sectionId,
}: {
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	return (
		<Card className="py-4">
			<CardContent className="flex flex-col divide-y divide-border [&>*+*]:pt-5">
				<LessonResourcesTab
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
				<LessonAssignmentsTab
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
				<LessonAnnouncementsTab
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
			</CardContent>
		</Card>
	);
}
