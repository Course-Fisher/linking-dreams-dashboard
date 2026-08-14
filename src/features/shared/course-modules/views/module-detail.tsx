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
import { useHasPermission } from "#/features/shared/organization/use-permission";

function OfferResponsesTab({
  courseId,
  moduleId,
}: {
  courseId: string;
  moduleId: string;
}) {
  const { data: responses } = useQuery(
    getOfferResponsesOptions(courseId, moduleId),
  );

  return (
    <div className="flex flex-col gap-3">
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
    </div>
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
  const { data: courseModule, isLoading } = useQuery(
    getCourseModuleOptions(courseId, moduleId),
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
                  {tabs.map(({ value, label, icon: Icon }) => (
                    <TabsTrigger key={value} value={value}>
                      <Icon aria-hidden />
                      {label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
                <TabsContent
                  value="notes"
                  className="mt-0 flex h-full min-h-96 flex-col"
                >
                  <ModuleNotesTab moduleId={moduleId} courseId={courseId} />
                </TabsContent>

                <TabsContent
                  value="resources"
                  className="mt-0 flex h-full min-h-96 flex-col"
                >
                  <ModuleResourcesTab moduleId={moduleId} courseId={courseId} />
                </TabsContent>

                <TabsContent
                  value="assignments"
                  className="mt-0 flex h-full min-h-96 flex-col"
                >
                  <ModuleAssignmentsTab
                    moduleId={moduleId}
                    courseId={courseId}
                  />
                </TabsContent>

                <TabsContent
                  value="announcements"
                  className="mt-0 flex h-full min-h-96 flex-col"
                >
                  <ModuleAnnouncementsTab
                    moduleId={moduleId}
                    courseId={courseId}
                  />
                </TabsContent>

                <TabsContent
                  value="progress"
                  className="mt-0 flex h-full min-h-96 flex-col"
                >
                  <ModuleProgressTab moduleId={moduleId} />
                </TabsContent>

                {courseModule.type === "offer" && canViewResponses && (
                  <TabsContent
                    value="responses"
                    className="mt-0 flex h-full min-h-96 flex-col"
                  >
                    <OfferResponsesTab
                      courseId={courseId}
                      moduleId={moduleId}
                    />
                  </TabsContent>
                )}
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Card>
  );
}
