"use client";

import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Card, CardContent } from "#/components/ui/card";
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
			<Card className="flex h-full min-h-0 flex-1 items-center justify-center">
				<EmptyState art={<LoadingArt />} title="Loading live class…" />
			</Card>
		);
	}

	if (!courseModule) {
		return (
			<Card className="flex h-full min-h-0 flex-1 items-center justify-center">
				<EmptyState title="Live class not found" />
			</Card>
		);
	}

	return (
		<div className="flex flex-col gap-4 py-4">
			<div>
				<h1 className="text-lg font-bold">{courseModule.title}</h1>
				{courseModule.description && (
					<p className="text-sm text-muted-foreground">
						{courseModule.description}
					</p>
				)}
			</div>

			<Card>
				<CardContent>
					<ModuleNotesTab moduleId={moduleId} courseId={courseId} />
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<ModuleResourcesTab moduleId={moduleId} courseId={courseId} />
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<ModuleAssignmentsTab moduleId={moduleId} courseId={courseId} />
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<ModuleAnnouncementsTab moduleId={moduleId} courseId={courseId} />
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<ModuleAttendanceTab
						moduleId={moduleId}
						moduleTitle={courseModule.title}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<ModuleProgressTab moduleId={moduleId} />
				</CardContent>
			</Card>

			<Card className="min-h-[28rem]">
				<CardContent className="h-full">
					<ModuleQueriesTab moduleId={moduleId} />
				</CardContent>
			</Card>
		</div>
	);
}
