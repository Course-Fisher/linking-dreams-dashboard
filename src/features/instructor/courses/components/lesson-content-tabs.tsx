"use client";

import { ClipboardListIcon, MegaphoneIcon, PaperclipIcon } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { LessonAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
import { LessonAssignmentsTab } from "#/features/instructor/courses/views/tabs/assignments";
import { LessonResourcesTab } from "#/features/instructor/courses/views/tabs/resources";

type LessonTabKey = "resources" | "assignments" | "announcements";

export function LessonContentTabs({
	lessonId,
	courseId,
	sectionId,
}: {
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	const [tab, setTab] = useState<LessonTabKey>("resources");

	return (
		<Tabs value={tab} onValueChange={(v) => setTab(v as LessonTabKey)}>
			<TabsList variant="line">
				<TabsTrigger value="resources">
					<PaperclipIcon data-icon="inline-start" />
					Resources
				</TabsTrigger>
				<TabsTrigger value="assignments">
					<ClipboardListIcon data-icon="inline-start" />
					Assignments
				</TabsTrigger>
				<TabsTrigger value="announcements">
					<MegaphoneIcon data-icon="inline-start" />
					Announcements
				</TabsTrigger>
			</TabsList>
			<TabsContent value="resources" className="max-h-96 overflow-y-auto pt-2">
				<LessonResourcesTab
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
			</TabsContent>
			<TabsContent
				value="assignments"
				className="max-h-96 overflow-y-auto pt-2"
			>
				<LessonAssignmentsTab
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
			</TabsContent>
			<TabsContent
				value="announcements"
				className="max-h-96 overflow-y-auto pt-2"
			>
				<LessonAnnouncementsTab
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
			</TabsContent>
		</Tabs>
	);
}
