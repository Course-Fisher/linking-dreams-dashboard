"use client";

import { Card, CardContent } from "#/components/ui/card";
import { LessonAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
import { LessonAssignmentsTab } from "#/features/instructor/courses/views/tabs/assignments";
import { LessonResourcesTab } from "#/features/instructor/courses/views/tabs/resources";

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
