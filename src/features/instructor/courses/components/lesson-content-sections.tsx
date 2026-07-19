"use client";

import { Card, CardContent } from "#/components/ui/card";
import { ScrollArea } from "#/components/ui/scroll-area";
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
		<Card className="h-full min-h-0 flex-1 py-4">
			<CardContent className="min-h-0 flex-1 p-0">
				<ScrollArea className="h-full">
					<div className="flex flex-col gap-5 px-4">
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
					</div>
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
