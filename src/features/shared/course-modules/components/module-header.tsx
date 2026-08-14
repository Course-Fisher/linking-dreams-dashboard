"use client";

import {
  CalendarIcon,
  PencilIcon,
  PlayCircleIcon,
  PlayIcon,
  SquareIcon,
  VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { useUpdateCourseModule } from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import {
  formatModuleLiveWindow,
  moduleLifecycleAction,
} from "#/features/shared/course-modules/utils";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function ModuleHeader({
  courseModule,
  courseId,
}: {
  courseModule: ICourseModule;
  courseId: string;
}) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const canUpdate = useHasPermission("courses", "update");
  const statusMutation = useUpdateCourseModule(courseId);

  const liveWindow = formatModuleLiveWindow(courseModule);
  const lifecycle = moduleLifecycleAction(courseModule);
  const canJoin =
    !!courseModule.joinClassUrl &&
    (courseModule.status === "live" || courseModule.status === "scheduled");

  return (
    <div className="flex shrink-0 flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold">{courseModule.title}</h1>
            <ModuleStatusBadge status={courseModule.status} />
            {!courseModule.isPublished && (
              <Badge variant="neutral">Draft</Badge>
            )}
            {courseModule.price != null && (
              <Badge variant="outline" className="tabular-nums">
                {courseModule.price}
              </Badge>
            )}
            {courseModule.type === "offer" && (
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
              >
                Offer
              </Badge>
            )}
          </div>

          {courseModule.description && (
            <RichTextContent
              html={courseModule.description}
              className="mt-1 max-w-prose text-sm text-muted-foreground"
            />
          )}

          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            {liveWindow && (
              <>
                <CalendarIcon className="size-3.5 shrink-0" aria-hidden />
                {liveWindow}
              </>
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {canUpdate && lifecycle && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                statusMutation.mutate({
                  id: courseModule.id,
                  data: { status: lifecycle.next },
                })
              }
              disabled={statusMutation.isPending}
            >
              {statusMutation.isPending ? (
                <Spinner />
              ) : lifecycle.next === "live" ? (
                <PlayIcon className="text-success" />
              ) : (
                <SquareIcon />
              )}
              {lifecycle.label}
            </Button>
          )}
          {canJoin && (
            <Button size="sm" asChild>
              <a
                href={courseModule.joinClassUrl}
                target="_blank"
                rel="noreferrer"
              >
                <VideoIcon />
                Join class
              </a>
            </Button>
          )}
          {courseModule.recordedClassUrl && (
            <Button size="sm" variant="outline" asChild>
              <a
                href={courseModule.recordedClassUrl}
                target="_blank"
                rel="noreferrer"
              >
                <PlayCircleIcon />
                Recording
              </a>
            </Button>
          )}
          {canUpdate && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditOpen(true)}
            >
              <PencilIcon />
              Edit
            </Button>
          )}
        </div>
      </div>

      <FormDialog
        title="Edit live class"
        description="Update the live class details"
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      >
        <ModuleForm
          courseId={courseId}
          initialValues={courseModule}
          onCancel={() => setIsEditOpen(false)}
          onSuccess={() => setIsEditOpen(false)}
        />
      </FormDialog>
    </div>
  );
}
