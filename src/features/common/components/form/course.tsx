import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { ImageUpload } from "#/components/common/image-upload";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import { getCategoriesOptions } from "#/features/common/api/categories";
import {
  courseSchema,
  type ICreateCoursePayload,
} from "#/features/common/schemas/course";
import type { ICourse } from "#/features/common/types";

interface CourseFormProps {
  initialValues?: ICourse;
  onSubmit: (values: ICreateCoursePayload) => void;
  isPending: boolean;
}

export function CourseForm({
  initialValues,
  onSubmit,
  isPending,
}: CourseFormProps) {
  const isEdit = !!initialValues;

  const form = useForm({
    defaultValues: {
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      price: initialValues?.price ?? 0,
      discountedPrice: initialValues?.discountedPrice ?? 0,
      isPublished: initialValues?.isPublished ?? false,
      isFree: initialValues?.isFree ?? false,
      categoryId: initialValues?.categoryId ?? undefined,
      level: initialValues?.level ?? "beginner",
      isFeatured: initialValues?.isFeatured ?? false,
      resources: initialValues?.resources?.join(", ") ?? "",
      promotionalVideo: initialValues?.promotionalVideo ?? "",
      thumbnail: initialValues?.thumbnail ?? "",
    },
    validators: {
      // @ts-expect-error
      onSubmit: courseSchema,
    },
    onSubmit: async ({ value }) => {
      const payload = {
        ...value,
        resources: value.resources
          ? value.resources
              .split(",")
              .map((r) => r.trim())
              .filter(Boolean)
          : [],
      };
      onSubmit(payload);
    },
  });

  const { data: categories } = useQuery(getCategoriesOptions());

  return (
    <div className="space-y-6">
      <form
        id="course-form"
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
                    placeholder="Course title"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="description">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Course description"
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          {isEdit && (
            <div className="flex flex-col gap-2">
              <form.Field name="isPublished">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <FieldLabel htmlFor={field.name}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <FieldContent>
                          <FieldTitle>Published</FieldTitle>
                          <FieldDescription>
                            Draft or Published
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
              <form.Field name="isFeatured">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <FieldLabel htmlFor={field.name}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <FieldContent>
                          <FieldTitle>Featured</FieldTitle>
                          <FieldDescription>Featured</FieldDescription>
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
          )}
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
              form="course-form"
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
