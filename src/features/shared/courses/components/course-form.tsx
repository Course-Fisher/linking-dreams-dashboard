import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { ImageUpload } from "#/components/shared/image-upload";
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
import { getCategoriesOptions } from "#/features/shared/categories/api";
import {
  courseSchema,
  type ICreateCoursePayload,
} from "#/features/shared/courses/schemas/course";
import type { ICourse } from "#/features/shared/courses/types/course";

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
          {/* <div className="grid grid-cols-2 gap-4">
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
                        {categories.map((category) => (
                          <SelectItem
                            key={category.id}
                            value={category.id.toString()}
                          >
                            {category.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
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
                      // biome-ignore lint/suspicious/noExplicitAny: form field value cast
                      onValueChange={(val) => field.handleChange(val as any)}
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
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </div> */}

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

          {/* <form.Field name="thumbnail">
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
          </form.Field> */}

          {/* <form.Field name="promotionalVideo">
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
                    placeholder="https://..."
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field> */}

          {/* <form.Field name="isFree">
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
          </form.Field> */}

          {/* <form.Subscribe selector={(state) => [state.values.isFree]}>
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
          </form.Subscribe> */}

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

                    // <Field orientation="horizontal" data-invalid={isInvalid}>
                    //   <Switch
                    //     id={field.name}
                    //     name={field.name}
                    //     checked={field.state.value}
                    //     onCheckedChange={field.handleChange}
                    //     aria-invalid={isInvalid}
                    //   />
                    //   <FieldLabel htmlFor={field.name}>Published</FieldLabel>
                    //   {isInvalid && (
                    //     <FieldError errors={field.state.meta.errors} />
                    //   )}
                    // </Field>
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
