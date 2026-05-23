import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { ImageUpload } from "#/components/shared/image-upload";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { coursesKeys, useUpdateCourse } from "#/features/shared/courses/api";
import type { ICourse } from "#/features/shared/courses/types/course";

const schema = z.object({
  thumbnail: z.string().optional(),
  promotionalVideo: z.string().optional(),
});

interface Props {
  course: ICourse;
}

export function MediaTab({ course }: Props) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateCourse(() => {
    queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
  });

  const form = useForm({
    defaultValues: {
      thumbnail: course.thumbnail ?? "",
      promotionalVideo: course.promotionalVideo ?? "",
    },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Media</CardTitle>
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
            <form.Field name="thumbnail">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Course Thumbnail</FieldLabel>
                    <ImageUpload
                      value={field.state.value}
                      onChange={field.handleChange}
                      onRemove={() => field.handleChange("")}
                      folder="courses"
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="promotionalVideo">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Promotional Video URL
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="https://"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>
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
