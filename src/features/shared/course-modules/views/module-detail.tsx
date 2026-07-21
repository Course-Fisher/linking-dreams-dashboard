"use client";

import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Card, CardContent } from "#/components/ui/card";
import { ScrollArea } from "#/components/ui/scroll-area";
import { ModuleStudentsPanel } from "#/features/shared/course-modules/components/module-students-panel";
import { getCourseModuleOptions } from "#/features/shared/course-modules/queries";
import { ModuleAnnouncementsTab } from "#/features/shared/module-announcements/components/module-announcements-tab";
import { ModuleAssignmentsTab } from "#/features/shared/module-assignments/components/module-assignments-tab";
import { ModuleAttendanceTab } from "#/features/shared/module-attendance/components/module-attendance-tab";
import { ModuleNotesTab } from "#/features/shared/module-notes/components/module-notes-tab";
import { ModuleProgressTab } from "#/features/shared/module-progress/components/module-progress-tab";
import { ModuleQueriesTab } from "#/features/shared/module-queries/components/module-queries-tab";
import { ModuleResourcesTab } from "#/features/shared/module-resources/components/module-resources-tab";

export function ModuleDetailPage({
	courseId,
	moduleId,
}: {
	courseId: string;
	moduleId: string;
}) {
	const { data: courseModule, isLoading } = useQuery(
		getCourseModuleOptions(courseId, moduleId),
	);

	if (isLoading) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
					art={<LoadingArt />}
					title="Loading live class…"
				/>
			</Card>
		);
	}

	if (!courseModule) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState className="flex-1" title="Live class not found" />
			</Card>
		);
	}

	return (
		<Card className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4">
			<div className="shrink-0">
				<h1 className="text-lg font-bold">{courseModule.title}</h1>
				{courseModule.description && (
					<p className="text-sm text-muted-foreground">
						{courseModule.description}
					</p>
				)}
			</div>
			<div className="flex min-h-0 flex-1 flex-col gap-4 justify-center lg:flex-row">
				<div className="flex min-h-0 lg:w-80 lg:shrink-0">
					<ModuleStudentsPanel courseId={courseId} moduleId={moduleId} />
				</div>
				<Card className="h-full min-h-0 flex-1 py-4">
					<CardContent className="min-h-0 flex-1 p-0">
						<ScrollArea className="h-full">
							<div className="flex flex-col gap-5 px-4">
								<ModuleNotesTab moduleId={moduleId} courseId={courseId} />
								<ModuleResourcesTab moduleId={moduleId} courseId={courseId} />
								<ModuleAssignmentsTab moduleId={moduleId} courseId={courseId} />
								<ModuleAnnouncementsTab
									moduleId={moduleId}
									courseId={courseId}
								/>
								<ModuleAttendanceTab
									moduleId={moduleId}
									moduleTitle={courseModule.title}
								/>
								<ModuleProgressTab moduleId={moduleId} />
								<div className="min-h-[24rem]">
									<ModuleQueriesTab moduleId={moduleId} />
								</div>
							</div>
						</ScrollArea>
					</CardContent>
				</Card>
			</div>
		</Card>
	);
}
