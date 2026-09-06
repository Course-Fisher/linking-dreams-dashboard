"use client";

import { useQuery } from "@tanstack/react-query";
import {
	ChartColumnIcon,
	ClipboardListIcon,
	FolderIcon,
	MegaphoneIcon,
	MessageSquareIcon,
	StickyNoteIcon,
} from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { Card, CardContent } from "#/components/ui/card";
import { Skeleton } from "#/components/ui/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { ModuleHeader } from "#/features/shared/course-modules/components/module-header";
import { ModuleStudentsPanel } from "#/features/shared/course-modules/components/module-students-panel";
import {
	getCourseModuleOptions,
	getOfferResponsesOptions,
} from "#/features/shared/course-modules/queries";
import type { ModuleDetailTab } from "#/features/shared/course-modules/schema";
import { ModuleAnnouncementsTab } from "#/features/shared/module-announcements/components/module-announcements-tab";
import { ModuleAssignmentsTab } from "#/features/shared/module-assignments/components/module-assignments-tab";
import { ModuleNotesTab } from "#/features/shared/module-notes/components/module-notes-tab";
import { ModuleProgressTab } from "#/features/shared/module-progress/components/module-progress-tab";
import { ModuleResourcesTab } from "#/features/shared/module-resources/components/module-resources-tab";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { useHasPermission } from "#/features/shared/organization/use-permission";

function OfferResponsesTab({
	courseId,
	moduleId,
}: {
	courseId: string;
	moduleId: string;
}) {
	const persona = usePersona();
	const { data: responses } = useQuery(
		getOfferResponsesOptions(persona, courseId, moduleId),
	);

	return (
		<Card className="min-h-0 flex-1 rounded-none border-0 bg-transparent shadow-none">
			<CardContent className="flex flex-col gap-3 overflow-x-auto p-4">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Student</TableHead>
							<TableHead>Choice</TableHead>
							<TableHead>Responded at</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{responses?.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={3}
									className="text-center text-muted-foreground"
								>
									No responses yet
								</TableCell>
							</TableRow>
						)}
						{responses?.map((response) => (
							<TableRow key={response.id}>
								<TableCell>
									{response.student?.name ?? response.studentId}
								</TableCell>
								<TableCell>{response.choiceId ?? "CTA click"}</TableCell>
								<TableCell>
									{new Date(response.createdAt).toLocaleString()}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}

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

const BASE_TABS = [
	{ value: "notes", label: "Notes", icon: StickyNoteIcon },
	{ value: "resources", label: "Resources", icon: FolderIcon },
	{ value: "assignments", label: "Assignments", icon: ClipboardListIcon },
	{ value: "announcements", label: "Announcements", icon: MegaphoneIcon },
	{ value: "progress", label: "Progress", icon: ChartColumnIcon },
] as const;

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
	const persona = usePersona();
	const { data: courseModule, isLoading } = useQuery(
		getCourseModuleOptions(persona, courseId, moduleId),
	);
	const canViewResponses = useHasPermission("module_offers", "read");

	if (isLoading) return <ModuleDetailSkeleton />;

	if (!courseModule) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState className="flex-1" title="Live class not found" />
			</Card>
		);
	}

	const tabs =
		courseModule.type === "offer" && canViewResponses
			? [
					...BASE_TABS,
					{
						value: "responses" as const,
						label: "Responses",
						icon: MessageSquareIcon,
					},
				]
			: BASE_TABS;

	const paneCard = "rounded-none border-0 bg-transparent shadow-none";

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-3">
			<ModuleHeader courseModule={courseModule} courseId={courseId} />

			<div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden rounded-lg border lg:grid-cols-[24rem_1fr] xl:grid-cols-[28rem_1fr]">
				<div className="flex min-h-0 flex-col border-b lg:border-r lg:border-b-0">
					<ModuleStudentsPanel
						courseId={courseId}
						moduleId={moduleId}
						cardClassName={paneCard}
					/>
				</div>

				<div className="flex min-h-0 flex-col">
					<Tabs
						value={tab}
						onValueChange={(value) => onTabChange(value as ModuleDetailTab)}
						className="flex min-h-0 flex-1 flex-col"
					>
						<div className="shrink-0 overflow-x-auto border-b p-2">
							<TabsList>
								{tabs.map(({ value, label, icon: Icon }) => (
									<TabsTrigger key={value} value={value}>
										<Icon aria-hidden />
										{label}
									</TabsTrigger>
								))}
							</TabsList>
						</div>

						<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
							<TabsContent
								value="notes"
								className="mt-0 flex h-full min-h-0 flex-col"
							>
								<ModuleNotesTab
									moduleId={moduleId}
									courseId={courseId}
									cardClassName={paneCard}
								/>
							</TabsContent>

							<TabsContent
								value="resources"
								className="mt-0 flex h-full min-h-0 flex-col"
							>
								<ModuleResourcesTab
									moduleId={moduleId}
									courseId={courseId}
									cardClassName={paneCard}
								/>
							</TabsContent>

							<TabsContent
								value="assignments"
								className="mt-0 flex h-full min-h-0 flex-col"
							>
								<ModuleAssignmentsTab
									moduleId={moduleId}
									courseId={courseId}
									cardClassName={paneCard}
								/>
							</TabsContent>

							<TabsContent
								value="announcements"
								className="mt-0 flex h-full min-h-0 flex-col"
							>
								<ModuleAnnouncementsTab
									moduleId={moduleId}
									courseId={courseId}
									cardClassName={paneCard}
								/>
							</TabsContent>

							<TabsContent
								value="progress"
								className="mt-0 flex h-full min-h-0 flex-col overflow-y-auto"
							>
								<ModuleProgressTab
									moduleId={moduleId}
									cardClassName={paneCard}
								/>
							</TabsContent>

							{courseModule.type === "offer" && canViewResponses && (
								<TabsContent
									value="responses"
									className="mt-0 flex h-full min-h-0 flex-col"
								>
									<OfferResponsesTab courseId={courseId} moduleId={moduleId} />
								</TabsContent>
							)}
						</div>
					</Tabs>
				</div>
			</div>
		</div>
	);
}
