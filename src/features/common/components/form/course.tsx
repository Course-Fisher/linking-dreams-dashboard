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
import {
  courseSchema,
  type ICreateCoursePayload,
} from "#/features/common/schemas/course";
import type { ICourse } from "#/features/common/types";
import { useForm } from "@tanstack/react-form";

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
    },
    validators: {
      // @ts-ignore
      onSubmit: courseSchema,
    },
    onSubmit: async ({ value }) => {
      onSubmit(value);
    },
  });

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
                    placeholder="Course title"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />

          <form.Field
            name="description"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Course description"
                />
              </Field>
            )}
          />

          <form.Field
            name="isFree"
            children={(field) => (
              <Field orientation="horizontal">
                <Switch
                  id={field.name}
                  name={field.name}
                  checked={field.state.value}
                  onCheckedChange={(checked) => {
                    field.handleChange(checked);
                    if (checked) {
                      form.setFieldValue("price", 0);
                      form.setFieldValue("discountedPrice", 0);
                    }
                  }}
                />
                <FieldLabel htmlFor={field.name}>Free Course</FieldLabel>
              </Field>
            )}
          />

          <form.Subscribe
            selector={(state) => [state.values.isFree]}
            children={([isFree]) =>
              !isFree && (
                <div className="grid grid-cols-2 gap-4">
                  <form.Field
                    name="price"
                    children={(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Price</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          type="number"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(parseFloat(e.target.value) || 0)
                          }
                        />
                      </Field>
                    )}
                  />

                  <form.Field
                    name="discountedPrice"
                    children={(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>
                          Discounted Price
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          type="number"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(parseFloat(e.target.value) || 0)
                          }
                        />
                      </Field>
                    )}
                  />
                </div>
              )
            }
          />

          {isEdit && (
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
          )}
        </FieldGroup>
      </form>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
        children={([isSubmitting, canSubmit]) => (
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
      />
    </div>
  );
}
