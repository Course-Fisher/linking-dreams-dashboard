"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CheckIcon,
  ClipboardListIcon,
  FolderIcon,
  MegaphoneIcon,
  PlusIcon,
  StickyNoteIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { ModuleAnnouncementForm } from "#/features/shared/module-announcements/components/module-announcement-form";
import { ModuleAnnouncementsTab } from "#/features/shared/module-announcements/components/module-announcements-tab";
import { useCreateModuleAnnouncement } from "#/features/shared/module-announcements/mutations";
import { ModuleAssignmentForm } from "#/features/shared/module-assignments/components/module-assignment-form";
import { ModuleAssignmentsTab } from "#/features/shared/module-assignments/components/module-assignments-tab";
import { useCreateModuleAssignment } from "#/features/shared/module-assignments/mutations";
import { useMarkModuleAttendance } from "#/features/shared/module-attendance/mutations";
import { getModuleRosterOptions } from "#/features/shared/module-attendance/queries";
import type { IModuleAttendanceRosterEntry } from "#/features/shared/module-attendance/types";
import { ModuleNoteForm } from "#/features/shared/module-notes/components/module-note-form";
import { ModuleNotesTab } from "#/features/shared/module-notes/components/module-notes-tab";
import { useCreateModuleNote } from "#/features/shared/module-notes/mutations";
import { ModuleResourceForm } from "#/features/shared/module-resources/components/module-resource-form";
import { ModuleResourcesTab } from "#/features/shared/module-resources/components/module-resources-tab";
import { useCreateModuleResource } from "#/features/shared/module-resources/mutations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { StudentProgressDialog } from "#/features/shared/students/components/student-progress-dialog";
import { cn } from "#/lib/utils";

const CONTENT_TYPES = [
  { key: "note", label: "Note", icon: StickyNoteIcon },
  { key: "resource", label: "Resource", icon: FolderIcon },
  { key: "assignment", label: "Assignment", icon: ClipboardListIcon },
  { key: "announcement", label: "Announcement", icon: MegaphoneIcon },
] as const;

type ContentKey = (typeof CONTENT_TYPES)[number]["key"];

type PresentAbsent = "present" | "absent";

function AttendanceToggle({
  value,
  onChange,
  disabled,
}: {
  value: PresentAbsent | null;
  onChange: (next: PresentAbsent) => void;
  disabled?: boolean;
}) {
  const itemClass =
    "flex size-6 items-center justify-center rounded-full border border-input text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <RadioGroupPrimitive.Root
      value={value ?? undefined}
      onValueChange={(next) => onChange(next as PresentAbsent)}
      disabled={disabled}
      className="flex shrink-0 items-center gap-1"
    >
      <RadioGroupPrimitive.Item
        value="present"
        aria-label="Mark present"
        className={cn(
          itemClass,
          "data-[state=checked]:border-transparent data-[state=checked]:bg-success data-[state=checked]:text-success-foreground",
        )}
      >
        <CheckIcon className="size-3.5" />
      </RadioGroupPrimitive.Item>
      <RadioGroupPrimitive.Item
        value="absent"
        aria-label="Mark absent"
        className={cn(
          itemClass,
          "data-[state=checked]:border-transparent data-[state=checked]:bg-destructive data-[state=checked]:text-destructive-foreground",
        )}
      >
        <XIcon className="size-3.5" />
      </RadioGroupPrimitive.Item>
    </RadioGroupPrimitive.Root>
  );
}

function toPresentAbsent(
  status: IModuleAttendanceRosterEntry["status"],
): PresentAbsent | null {
  return status === "present" || status === "absent" ? status : null;
}

type Action =
  | { type: "details" }
  | { type: "view"; content: ContentKey }
  | { type: "add"; content: ContentKey };

function StudentRow({
  student,
  status,
  canMark,
  onChange,
  onSelectAction,
}: {
  student: IModuleAttendanceRosterEntry;
  status: PresentAbsent | null;
  canMark: boolean;
  onChange: (status: PresentAbsent) => void;
  onSelectAction: (action: Action) => void;
}) {
  return (
    <div className="flex items-center gap-2 py-2">
      <Avatar className="size-7 shrink-0">
        <AvatarImage src={undefined} alt={student.name} />
        <AvatarFallback className="text-xs font-semibold uppercase">
          {student.name.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="block w-full truncate text-left text-sm font-medium hover:underline"
            >
              {student.name}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem
              onClick={() => onSelectAction({ type: "details" })}
            >
              <UserIcon />
              View details
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {CONTENT_TYPES.map(({ key, label, icon: Icon }) => (
              <DropdownMenuGroup key={key}>
                <DropdownMenuLabel>{label}</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => onSelectAction({ type: "add", content: key })}
                >
                  <PlusIcon />
                  Add {label.toLowerCase()}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onSelectAction({ type: "view", content: key })}
                >
                  <Icon />
                  View {label.toLowerCase()}s
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </DropdownMenuGroup>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <p className="truncate text-xs text-muted-foreground">
          {student.email}
        </p>
      </div>
      {canMark ? (
        <AttendanceToggle value={status} onChange={onChange} />
      ) : (
        <span className="shrink-0 text-xs text-muted-foreground">
          {student.status === "present"
            ? "Present"
            : student.status === "late"
              ? "Late"
              : "Absent"}
        </span>
      )}
    </div>
  );
}

const CONTENT_LABEL: Record<ContentKey, string> = {
  note: "Note",
  resource: "Resource",
  assignment: "Assignment",
  announcement: "Announcement",
};

function AddContentDialog({
  content,
  courseId,
  moduleId,
  studentId,
  studentName,
  onOpenChange,
}: {
  content: ContentKey;
  courseId: string;
  moduleId: string;
  studentId: string;
  studentName: string;
  onOpenChange: (open: boolean) => void;
}) {
  const createNote = useCreateModuleNote(moduleId, () => onOpenChange(false));
  const createResource = useCreateModuleResource(moduleId, () =>
    onOpenChange(false),
  );
  const createAssignment = useCreateModuleAssignment(moduleId, () =>
    onOpenChange(false),
  );
  const createAnnouncement = useCreateModuleAnnouncement(moduleId, () =>
    onOpenChange(false),
  );

  return (
    <FormDialog
      title={`Add ${CONTENT_LABEL[content].toLowerCase()} for ${studentName}`}
      description={`Only visible to ${studentName}.`}
      open
      onOpenChange={onOpenChange}
    >
      {content === "note" && (
        <ModuleNoteForm
          courseId={courseId}
          presetStudentId={studentId}
          onSubmit={(values) => createNote.mutate({ ...values, moduleId })}
          isPending={createNote.isPending}
          onCancel={() => onOpenChange(false)}
        />
      )}
      {content === "resource" && (
        <ModuleResourceForm
          courseId={courseId}
          presetStudentId={studentId}
          onSubmit={(values) => createResource.mutate({ ...values, moduleId })}
          isPending={createResource.isPending}
          onCancel={() => onOpenChange(false)}
        />
      )}
      {content === "assignment" && (
        <ModuleAssignmentForm
          courseId={courseId}
          presetStudentId={studentId}
          onSubmit={(values) =>
            createAssignment.mutate({ ...values, moduleId: Number(moduleId) })
          }
          isPending={createAssignment.isPending}
          onCancel={() => onOpenChange(false)}
        />
      )}
      {content === "announcement" && (
        <ModuleAnnouncementForm
          courseId={courseId}
          presetStudentId={studentId}
          onSubmit={(values) =>
            createAnnouncement.mutate({ ...values, moduleId })
          }
          isPending={createAnnouncement.isPending}
          onCancel={() => onOpenChange(false)}
        />
      )}
    </FormDialog>
  );
}

export function ModuleStudentsPanel({
  courseId,
  moduleId,
}: {
  courseId: string;
  moduleId: string;
}) {
  const { data, isLoading, isError, refetch } = useQuery(
    getModuleRosterOptions(moduleId),
  );
  const canMark = useHasPermission("courses", "update");
  const markMutation = useMarkModuleAttendance(moduleId);
  const [active, setActive] = useState<{
    action: Action;
    student: { id: string; name: string };
  } | null>(null);

  const [overrides, setOverrides] = useState<Record<string, PresentAbsent>>({});
  const pendingRef = useRef<Map<string, PresentAbsent>>(new Map());

  const flush = useDebouncedCallback(() => {
    const records = Array.from(pendingRef.current, ([studentId, status]) => ({
      studentId,
      status,
    }));
    pendingRef.current.clear();
    if (records.length === 0) return;
    markMutation.mutate(records, {
      onSuccess: () => {
        setOverrides((prev) => {
          const next = { ...prev };
          for (const { studentId } of records) delete next[studentId];
          return next;
        });
      },
    });
  }, 600);

  function handleChange(studentId: string, status: PresentAbsent) {
    setOverrides((prev) => ({ ...prev, [studentId]: status }));
    pendingRef.current.set(studentId, status);
    flush();
  }

  const students = data ?? [];
  const close = () => setActive(null);

  return (
    <ListCard
      fill
      className="py-0"
      title="Students"
      description="Students enrolled in this live class."
      isLoading={isLoading}
      isError={isError}
      isEmpty={!isError && students.length === 0}
      loading={<LoadingState text="Loading students…" />}
      error={
        <ErrorState
          text="We couldn't load students. Please try again."
          reset={() => refetch()}
        />
      }
      empty={
        <EmptyState
          art={<EnrollmentsEmptyArt />}
          title="No students enrolled in this live class yet."
        />
      }
    >
      <div className="flex flex-col">
        {students.map((student) => (
          <StudentRow
            key={student.studentId}
            student={student}
            status={
              overrides[student.studentId] ?? toPresentAbsent(student.status)
            }
            canMark={canMark}
            onChange={(status) => handleChange(student.studentId, status)}
            onSelectAction={(action) =>
              setActive({
                action,
                student: { id: student.studentId, name: student.name },
              })
            }
          />
        ))}
      </div>

      {active?.action.type === "details" && (
        <StudentProgressDialog
          studentId={active.student.id}
          studentName={active.student.name}
          courseId={courseId}
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        />
      )}

      {active?.action.type === "add" && (
        <AddContentDialog
          content={active.action.content}
          courseId={courseId}
          moduleId={moduleId}
          studentId={active.student.id}
          studentName={active.student.name}
          onOpenChange={(open) => {
            if (!open) close();
          }}
        />
      )}

      {active?.action.type === "view" && (
        <ViewDialog
          title={`${CONTENT_LABEL[active.action.content]}s`}
          description="Shared with everyone in this live class, not just this student."
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
          {active.action.content === "note" && (
            <ModuleNotesTab moduleId={moduleId} courseId={courseId} />
          )}
          {active.action.content === "resource" && (
            <ModuleResourcesTab moduleId={moduleId} courseId={courseId} />
          )}
          {active.action.content === "assignment" && (
            <ModuleAssignmentsTab moduleId={moduleId} courseId={courseId} />
          )}
          {active.action.content === "announcement" && (
            <ModuleAnnouncementsTab moduleId={moduleId} courseId={courseId} />
          )}
        </ViewDialog>
      )}
    </ListCard>
  );
}
