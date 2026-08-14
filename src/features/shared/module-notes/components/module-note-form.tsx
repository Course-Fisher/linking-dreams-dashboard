import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { useAppForm } from "#/components/form";
import { MultiFileUpload } from "#/components/shared/multi-file-upload";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import {
  FormStepper,
  type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
  AudienceArt,
  LessonContentArt,
  MegaphoneArt,
  ResourceArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import {
  type ICreateModuleNotePayload,
  moduleNoteSchema,
} from "#/features/shared/module-notes/schema";
import type { IModuleNote } from "#/features/shared/module-notes/types";
import {
  WHOLE_COURSE_VALUE as EVERYONE_VALUE,
  isSpecificStudentsScope,
  SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";

interface ModuleNoteFormProps {
  initialValues?: IModuleNote;
  onSubmit: (values: Omit<ICreateModuleNotePayload, "moduleId">) => void;
  isPending: boolean;
  courseId: string;
  onCancel?: () => void;
  presetStudentId?: string;
}

const AUDIENCE_OPTIONS = [
  {
    value: EVERYONE_VALUE,
    label: "Everyone in this class",
    description: "All students who can access this live class",
  },
  {
    value: SPECIFIC_STUDENTS_VALUE,
    label: "Specific students",
    description: "Pick individual enrolled students",
  },
];

type ModuleNoteValues = {
  title: string;
  content: string;
  isPublished: boolean;
  scope: string;
};

export function ModuleNoteForm({
  initialValues,
  onSubmit,
  isPending,
  courseId,
  onCancel,
  presetStudentId,
}: ModuleNoteFormProps) {
  const isEdit = !!initialValues;
  const students = useTargetableStudents({ courseId });
  const [studentIds, setStudentIds] = useState<string[]>(
    () => initialValues?.recipientIds ?? [],
  );
  const [files, setFiles] = useState<string[]>(
    () => initialValues?.files?.map((f) => f.url) ?? [],
  );

  const form = useAppForm({
    defaultValues: {
      title: initialValues?.title ?? "",
      content: initialValues?.content ?? "",
      isPublished: initialValues?.isPublished ?? true,
      scope: initialValues?.recipientIds?.length
        ? SPECIFIC_STUDENTS_VALUE
        : EVERYONE_VALUE,
    },
    validators: { onSubmit: moduleNoteSchema },
    onSubmit: async ({ value }) => {
      onSubmit({
        title: value.title,
        content: value.content,
        isPublished: value.isPublished,
        files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
        studentIds: presetStudentId
          ? [presetStudentId]
          : isSpecificStudentsScope(value.scope)
            ? studentIds
            : [],
      });
    },
  });

  const scopeValue = useStore(form.store, (s) => s.values.scope);
  const showAudience = !presetStudentId && isSpecificStudentsScope(scopeValue);

  function toggleStudent(id: string, checked: boolean) {
    setStudentIds((prev) =>
      checked ? [...prev, id] : prev.filter((s) => s !== id),
    );
  }

  const steps: StepDef<ModuleNoteValues>[] = [
    {
      key: "title",
      eyebrow: "Note",
      title: "What's the note about?",
      description: "Give your note a clear, short title.",
      art: MegaphoneArt,
      canAdvance: (v) => v.title.trim().length > 0,
      render: () => (
        <form.AppField name="title">
          {(field) => (
            <field.TextField label="Title" placeholder="Note title" autoFocus />
          )}
        </form.AppField>
      ),
    },
    {
      key: "content",
      eyebrow: "",
      title: "Write the note",
      description: "",
      art: LessonContentArt,
      canAdvance: (v) => v.content.trim().length > 0,
      multiline: true,
      fullWidth: true,
      render: () => (
        <form.AppField name="content">
          {(field) => <field.RichTextField />}
        </form.AppField>
      ),
    },
    {
      key: "files",
      eyebrow: "Files",
      title: "Attach files (optional)",
      description: "Add any files students should have alongside this note.",
      art: ResourceArt,
      canAdvance: () => true,
      render: () => (
        <MultiFileUpload
          files={files}
          onChange={setFiles}
          folder="linking-dreams/module-notes"
        />
      ),
    },
  ];

  if (!presetStudentId) {
    steps.push({
      key: "audience-choice",
      eyebrow: "Audience",
      title: "Who is this for?",
      description:
        "Share it with everyone in this live class, or target specific (enrolled) students.",
      art: AudienceArt,
      canAdvance: () => true,
      render: () => (
        <form.AppField name="scope">
          {(field) => (
            <field.RadioGroupField
              label="Audience"
              options={AUDIENCE_OPTIONS}
            />
          )}
        </form.AppField>
      ),
    });
  }

  if (showAudience) {
    steps.push({
      key: "audience",
      eyebrow: "Audience",
      title: "Which students?",
      description: "Pick the students who should see this note.",
      art: AudienceArt,
      canAdvance: () => studentIds.length > 0,
      render: () => (
        <StudentPickerField
          students={students}
          value={studentIds}
          onToggle={toggleStudent}
          onReplace={setStudentIds}
        />
      ),
    });
  }

  return (
    <form.Subscribe selector={(s) => s.values}>
      {(values) => (
        <FormStepper<ModuleNoteValues>
          steps={steps}
          values={values}
          eyebrow={isEdit ? "Edit" : "Create"}
          submitLabel={isEdit ? "Save" : "Create"}
          pendingLabel={isEdit ? "Saving…" : "Creating…"}
          isPending={isPending}
          onComplete={() => form.handleSubmit()}
          onCancel={() => onCancel?.()}
        />
      )}
    </form.Subscribe>
  );
}
