import { useForm } from "@tanstack/react-form";
import { Button } from "#/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
  announcementSchema,
  type ICreateAnnouncementPayload,
} from "../../schemas/announcement";
import type { IAnnouncement } from "../../types";

interface AnnouncementFormProps {
  initialValues?: IAnnouncement;
  onSubmit: (values: ICreateAnnouncementPayload) => void;
  isPending: boolean;
}

export function AnnouncementForm({
  initialValues,
  onSubmit,
  isPending,
}: AnnouncementFormProps) {
  const isEdit = !!initialValues;

  const form = useForm({
    defaultValues: {
      title: initialValues?.title || "",
      content: initialValues?.content || "",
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
          <form.Field name="title">
            {(field) => {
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
          </form.Field>

          <form.Field name="content">
            {(field) => {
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
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="isPublished">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <FieldLabel htmlFor={field.name}>
                  <Field orientation="horizontal" data-invalid={isInvalid}>
                    <FieldContent>
                      <FieldTitle>Published</FieldTitle>
                      <FieldDescription>Draft or Published</FieldDescription>
                    </FieldContent>
                    <Switch
                      id={field.name}
                      name={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                      aria-invalid={isInvalid}
                    />
                  </Field>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </FieldLabel>
              );
            }}
          </form.Field>
        </FieldGroup>
      </form>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
      >
        {([isSubmitting, canSubmit]) => (
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              form="announcement-form"
              disabled={isSubmitting || isPending || !canSubmit}
            >
              {(isSubmitting || isPending) && <Spinner />}
              {isEdit ? "Save" : "Create"}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </div>
  );
}
