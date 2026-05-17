import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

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
import {
  coursesKeys,
  useUpdateCourse,
} from "#/features/common/api/courses";
import { getCategoriesOptions } from "#/features/common/api/categories";
import type { ICourse } from "#/features/common/types";

// ── Schema per tab ─────────────────────────────────────────────

const basicInfoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  categoryId: z.number().optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
});

const mediaSchema = z.object({
  thumbnail: z.string().optional(),
  promotionalVideo: z.string().optional(),
});

const pricingSchema = z.object({
  isFree: z.boolean(),
  price: z.coerce.number().min(0),
  discountedPrice: z.coerce.number().min(0),
});

const settingsSchema = z.object({
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
});

// ── Tab 1: Basic Info ──────────────────────────────────────────

interface TabProps {
  course: ICourse;
}

export function BasicInfoTab({ course }: TabProps) {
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
    validators: { onSubmit: basicInfoSchema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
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
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Category</FieldLabel>
                  <Select
                    value={field.state.value?.toString() ?? ""}
                    onValueChange={(val) =>
                      field.handleChange(val ? Number(val) : undefined)
                    }
                  >
                    <SelectTrigger id={field.name} aria-invalid={isInvalid}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {(categories ?? []).map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id.toString()}
                        >
                          {category.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="level">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Level</FieldLabel>
                  <Select
                    value={field.state.value}
                    onValueChange={(val) =>
                      field.handleChange(
                        val as "beginner" | "intermediate" | "advanced",
                      )
                    }
                  >
                    <SelectTrigger id={field.name} aria-invalid={isInvalid}>
                      <SelectValue placeholder="Select a level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">
                        Intermediate
                      </SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>
      </FieldGroup>

      <Button type="submit" disabled={updateMutation.isPending}>
        {updateMutation.isPending && <Spinner />}
        Save
      </Button>
    </form>
  );
}

// ── Tab 2: Media ───────────────────────────────────────────────

export function MediaTab({ course }: TabProps) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateCourse(() => {
    queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
  });

  const form = useForm({
    defaultValues: {
      thumbnail: course.thumbnail ?? "",
      promotionalVideo: course.promotionalVideo ?? "",
    },
    validators: { onSubmit: mediaSchema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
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
  );
}

// ── Tab 3: Pricing ─────────────────────────────────────────────

export function PricingTab({ course }: TabProps) {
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
    validators: { onSubmit: pricingSchema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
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
              <Field orientation="horizontal" data-invalid={isInvalid}>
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
                  aria-invalid={isInvalid}
                />
                <FieldLabel htmlFor={field.name}>Free Course</FieldLabel>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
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
                      field.state.meta.isTouched && !field.state.meta.isValid;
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
                      field.state.meta.isTouched && !field.state.meta.isValid;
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
  );
}

// ── Tab 4: Settings ────────────────────────────────────────────

interface SettingsTabProps extends TabProps {
  isAdmin?: boolean;
}

export function SettingsTab({ course, isAdmin }: SettingsTabProps) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateCourse(() => {
    queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
  });

  const form = useForm({
    defaultValues: {
      isPublished: course.isPublished ?? false,
      isFeatured: course.isFeatured ?? false,
    },
    validators: { onSubmit: settingsSchema },
    onSubmit: async ({ value }) => {
      updateMutation.mutate({ id: course.id, data: value });
    },
  });

  return (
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
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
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
  );
}
