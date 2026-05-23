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
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { coursesKeys, useUpdateCourse } from "#/features/shared/courses/api";
import type { ICourse } from "#/features/shared/courses/types/course";

const schema = z.object({
  isFree: z.boolean(),
  price: z.coerce.number().min(0),
  discountedPrice: z.coerce.number().min(0),
});

interface Props {
  course: ICourse;
}

export function PricingTab({ course }: Props) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateCourse(() => {
    queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
  });

  const form = useForm({
    defaultValues: {
      isFree: course.isFree ?? false,
      price: course.price ?? 0,
      discountedPrice: course.discountedPrice ?? 0,
    },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pricing</CardTitle>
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
            <form.Field name="isFree">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <FieldLabel htmlFor={field.name}>
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <FieldContent>
                        <FieldTitle>Free</FieldTitle>
                        <FieldDescription>Paid or Free</FieldDescription>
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

            <form.Subscribe selector={(state) => [state.values.isFree]}>
              {([isFree]) =>
                !isFree && (
                  <div className="grid grid-cols-2 gap-4">
                    <form.Field name="price">
                      {(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid;
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>Price</FieldLabel>
                            <Input
                              id={field.name}
                              name={field.name}
                              type="number"
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              aria-invalid={isInvalid}
                            />
                            {isInvalid && (
                              <FieldError errors={field.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

                    <form.Field name="discountedPrice">
                      {(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid;
                        return (
                          <Field data-invalid={isInvalid}>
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
                                field.handleChange(
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              aria-invalid={isInvalid}
                            />
                            {isInvalid && (
                              <FieldError errors={field.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>
                  </div>
                )
              }
            </form.Subscribe>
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
