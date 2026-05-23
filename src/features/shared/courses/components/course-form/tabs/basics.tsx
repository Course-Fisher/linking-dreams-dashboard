import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { FormSelectField } from "#/components/shared/form-select-field";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { SelectItem } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import { coursesKeys, useUpdateCourse } from "#/features/shared/courses/api";
import { getCategoriesOptions } from "#/features/shared/categories/api";
import type { ICourse } from "#/features/shared/courses/types/course";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  categoryId: z.number().optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
});

interface Props {
  course: ICourse;
}

export function BasicInfoTab({ course }: Props) {
  const queryClient = useQueryClient();
  const { data: categories } = useQuery(getCategoriesOptions());
  const updateMutation = useUpdateCourse(() => {
    queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
  });

  const form = useForm({
    defaultValues: {
      title: course.title ?? "",
      description: course.description ?? "",
      categoryId: course.categoryId ?? undefined,
      level: course.level ?? "beginner",
    },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="max-w-2xl space-y-4"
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

            <div className="grid grid-cols-2 gap-4">
              <form.Field name="categoryId">
                {(field) => (
                  <FormSelectField
                    field={field}
                    label="Category"
                    placeholder="Select a category"
                    onValueChange={(val) =>
                      field.handleChange(val ? Number(val) : undefined)
                    }
                  >
                    {(categories ?? []).map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.title}
                      </SelectItem>
                    ))}
                  </FormSelectField>
                )}
              </form.Field>

              <form.Field name="level">
                {(field) => (
                  <FormSelectField
                    field={field}
                    label="Level"
                    placeholder="Select a level"
                  >
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </FormSelectField>
                )}
              </form.Field>
            </div>
          </FieldGroup>

          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending && <Spinner />}
            Save
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
