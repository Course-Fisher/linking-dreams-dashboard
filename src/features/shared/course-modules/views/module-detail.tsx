"use client";

import { useQuery } from "@tanstack/react-query";
import {
	CalendarCheckIcon,
	ChartColumnIcon,
	FolderIcon,
	MessagesSquareIcon,
} from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { Card, CardContent } from "#/components/ui/card";
import { ScrollArea } from "#/components/ui/scroll-area";
import { Skeleton } from "#/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { ModuleHeader } from "#/features/shared/course-modules/components/module-header";
import { ModuleStudentsPanel } from "#/features/shared/course-modules/components/module-students-panel";
import { getCourseModuleOptions } from "#/features/shared/course-modules/queries";
import type { ModuleDetailTab } from "#/features/shared/course-modules/schema";
import { ModuleAnnouncementsTab } from "#/features/shared/module-announcements/components/module-announcements-tab";
import { ModuleAssignmentsTab } from "#/features/shared/module-assignments/components/module-assignments-tab";
import { ModuleAttendanceTab } from "#/features/shared/module-attendance/components/module-attendance-tab";
import { ModuleNotesTab } from "#/features/shared/module-notes/components/module-notes-tab";
import { ModuleProgressTab } from "#/features/shared/module-progress/components/module-progress-tab";
import { ModuleQueriesTab } from "#/features/shared/module-queries/components/module-queries-tab";
import { ModuleResourcesTab } from "#/features/shared/module-resources/components/module-resources-tab";

const TABS = [
	{ value: "materials", label: "Materials", icon: FolderIcon },
	{ value: "attendance", label: "Attendance", icon: CalendarCheckIcon },
	{ value: "discussion", label: "Discussion", icon: MessagesSquareIcon },
	{ value: "progress", label: "Progress", icon: ChartColumnIcon },
] as const satisfies ReadonlyArray<{
	value: ModuleDetailTab;
	label: string;
	icon: typeof FolderIcon;
}>;

function ModuleDetailSkeleton() {
	return (
		<Card className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4">
			<div className="flex shrink-0 flex-col gap-2">
				<Skeleton className="h-6 w-64" />
				<Skeleton className="h-4 w-96 max-w-full" />
			</div>
			<div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
				<Skeleton className="h-48 lg:h-full lg:w-80 lg:shrink-0" />
				<Skeleton className="min-h-0 flex-1" />
			</div>
		</Card>
	);
}

export function ModuleDetailPage({
	courseId,
	moduleId,
	tab,
	onTabChange,
}: {
	courseId: string;
	moduleId: string;
	tab: ModuleDetailTab;
	onTabChange: (tab: ModuleDetailTab) => void;
}) {
	const { data: courseModule, isLoading } = useQuery(
		getCourseModuleOptions(courseId, moduleId),
	);

	if (isLoading) return <ModuleDetailSkeleton />;

	if (!courseModule) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState className="flex-1" title="Live class not found" />
			</Card>
		);
	}

	return (
		<Card className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4">
			<ModuleHeader courseModule={courseModule} courseId={courseId} />

			<div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
				<div className="flex min-h-0 lg:w-80 lg:shrink-0">
					<ModuleStudentsPanel courseId={courseId} moduleId={moduleId} />
				</div>

				<Card className="h-full min-h-0 flex-1 py-4">
					<CardContent className="flex min-h-0 flex-1 flex-col gap-3 p-0">
						<Tabs
							value={tab}
							onValueChange={(value) => onTabChange(value as ModuleDetailTab)}
							className="flex min-h-0 flex-1 flex-col gap-3"
						>
							<div className="shrink-0 overflow-x-auto px-4">
								<TabsList>
									{TABS.map(({ value, label, icon: Icon }) => (
										<TabsTrigger key={value} value={value}>
											<Icon aria-hidden />
											{label}
										</TabsTrigger>
									))}
								</TabsList>
							</div>

							<TabsContent value="materials" className="min-h-0 flex-1">
								<ScrollArea className="h-full">
									<div className="flex flex-col gap-5 px-4 pb-4">
										<ModuleNotesTab moduleId={moduleId} courseId={courseId} />
										<ModuleResourcesTab
											moduleId={moduleId}
											courseId={courseId}
										/>
										<ModuleAssignmentsTab
											moduleId={moduleId}
											courseId={courseId}
										/>
									</div>
								</ScrollArea>
							</TabsContent>

							<TabsContent value="attendance" className="min-h-0 flex-1">
								<ScrollArea className="h-full">
									<div className="px-4 pb-4">
										<ModuleAttendanceTab
											moduleId={moduleId}
											moduleTitle={courseModule.title}
										/>
									</div>
								</ScrollArea>
							</TabsContent>

							<TabsContent value="discussion" className="min-h-0 flex-1">
								<ScrollArea className="h-full">
									<div className="flex flex-col gap-5 px-4 pb-4">
										<ModuleAnnouncementsTab
											moduleId={moduleId}
											courseId={courseId}
										/>
										<ModuleQueriesTab moduleId={moduleId} />
									</div>
								</ScrollArea>
							</TabsContent>

							<TabsContent value="progress" className="min-h-0 flex-1">
								<ScrollArea className="h-full">
									<div className="px-4 pb-4">
										<ModuleProgressTab moduleId={moduleId} />
									</div>
								</ScrollArea>
							</TabsContent>
						</Tabs>
					</CardContent>
				</Card>
			</div>
		</Card>
	);
}
