import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { coursesKeys, useUpdateCourse } from "#/features/shared/courses/api";
import type { ICourse } from "#/features/shared/courses/types/course";

const schema = z.object({
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
});

interface Props {
  course: ICourse;
  isAdmin?: boolean;
}

export function SettingsTab({ course, isAdmin }: Props) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateCourse(() => {
    queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
  });

  const form = useForm({
    defaultValues: {
      isPublished: course.isPublished ?? false,
      isFeatured: course.isFeatured ?? false,
    },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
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

            {isAdmin && (
              <form.Field name="isFeatured">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <FieldLabel htmlFor={field.name}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <FieldContent>
                          <FieldTitle>Featured</FieldTitle>
                          <FieldDescription>Featured course</FieldDescription>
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
            )}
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
