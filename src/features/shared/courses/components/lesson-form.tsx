import { FormSelectField } from "#/components/shared/form-select-field";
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
import { SelectItem } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
  type ICreateLessonPayload,
  lessonSchema,
} from "#/features/shared/courses/schemas/lesson";
import type { ILesson } from "#/features/shared/courses/types/lesson";
import { useForm } from "@tanstack/react-form";

interface LessonFormProps {
  initialValues?: ILesson;
  onSubmit: (values: ICreateLessonPayload) => void;
  isPending: boolean;
}

export function LessonForm({
  initialValues,
  onSubmit,
  isPending,
}: LessonFormProps) {
  const isEdit = !!initialValues;

  const form = useForm({
    defaultValues: {
      title: initialValues?.title || "",
      description: initialValues?.description || "",
      type: initialValues?.type || "video",
      content: initialValues?.content || "",
      videoUrl: initialValues?.videoUrl || "",
      isFreePreview: initialValues?.isFreePreview || false,
      isPublished: initialValues?.isPublished || false,
    },
    validators: {
      // biome-ignore lint/suspicious/noExplicitAny: TanStack Form type mismatch with Zod
      onSubmit: lessonSchema as any,
    },
    onSubmit: async ({ value }) => {
      onSubmit(value);
    },
  });

  return (
    <div className="space-y-6">
      <form
        id="lesson-form"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="max-w-2xl"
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
                    placeholder="Title"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="type">
            {(field) => (
              <FormSelectField
                field={field}
                label="Lesson Type"
                placeholder="Select type"
              >
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="article">Article</SelectItem>
              </FormSelectField>
            )}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.type}>
            {(type) => (
              <>
                {type === "video" && (
                  <form.Field name="videoUrl">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Video URL
                          </FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="https://..."
                            aria-invalid={isInvalid}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                )}

                {type === "article" && (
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
                            placeholder="Lesson content text or markdown..."
                            rows={6}
                            aria-invalid={isInvalid}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                )}
              </>
            )}
          </form.Subscribe>

          <div className="flex flex-col gap-1">
            <form.Field name="isFreePreview">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <FieldLabel htmlFor={field.name}>
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <FieldContent>
                        <FieldTitle>Free Preview</FieldTitle>
                        <FieldDescription>
                          Make this lesson available as a free preview
                        </FieldDescription>
                      </FieldContent>
                      <Switch
                        id={field.name}
                        name={field.name}
                        checked={field.state.value}
                        onCheckedChange={field.handleChange}
                        aria-invalid={isInvalid}
                      />
                    </Field>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </FieldLabel>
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
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </FieldLabel>
                );
              }}
            </form.Field>
          </div>
        </FieldGroup>
      </form>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
      >
        {([isSubmitting, canSubmit]) => (
          <Field orientation="horizontal">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              disabled={isSubmitting || isPending}
            >
              Reset
            </Button>

            <Button
              type="submit"
              form="lesson-form"
              disabled={isSubmitting || isPending || !canSubmit}
            >
              {(isSubmitting || isPending) && <Spinner />}
              {isEdit ? "Save" : "Create"}
            </Button>
          </Field>
        )}
      </form.Subscribe>
    </div>
  );
}
