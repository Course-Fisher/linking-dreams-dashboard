import { Button } from "#/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import { useForm } from "@tanstack/react-form";
import { Combobox } from "#/components/common/combobox";
import {
  announcementSchema,
  type ICreateAnnouncementPayload,
} from "../../schemas/announcement";
import type { IAnnouncement } from "../../types";

interface AnnouncementFormProps {
  initialValues?: IAnnouncement;
  courses: { label: string; value: number }[];
  onSubmit: (values: ICreateAnnouncementPayload) => void;
  isPending: boolean;
}

export function AnnouncementForm({
  initialValues,
  courses,
  onSubmit,
  isPending,
}: AnnouncementFormProps) {
  const isEdit = !!initialValues;

  const form = useForm({
    defaultValues: {
      title: initialValues?.title || "",
      content: initialValues?.content || "",
      courseId: initialValues?.courseId ? Number(initialValues.courseId) : (courses[0]?.value ?? 0),
      isPublished: initialValues?.isPublished ?? true,
    },
    validators: {
      onSubmit: announcementSchema,
    },
    onSubmit: async ({ value }) => {
      onSubmit(value);
    },
  });

  return (
    <div className="space-y-6">
      <form
        id="announcement-form"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field
            name="courseId"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Course</FieldLabel>
                  <Combobox
                    options={courses}
                    value={field.state.value}
                    onValueChange={field.handleChange}
                    placeholder="Select a course"
                    searchPlaceholder="Search courses..."
                    emptyText="No courses found."
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />

          <form.Field
            name="title"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="Announcement title"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />

          <form.Field
            name="content"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Content</FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Write your message here..."
                    rows={6}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />

          <form.Field
            name="isPublished"
            children={(field) => (
              <Field orientation="horizontal">
                <Switch
                  id={field.name}
                  name={field.name}
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
                <FieldLabel htmlFor={field.name}>Published</FieldLabel>
              </Field>
            )}
          />
        </FieldGroup>
      </form>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
        children={([isSubmitting, canSubmit]) => (
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              form="announcement-form"
              disabled={isSubmitting || isPending || !canSubmit}
            >
              {(isSubmitting || isPending) && <Spinner />}
              {isEdit ? "Update Announcement" : "Create Announcement"}
            </Button>
          </div>
        )}
      />
    </div>
  );
}
