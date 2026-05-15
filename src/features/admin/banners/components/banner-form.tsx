import { useForm } from "@tanstack/react-form";
import { Spinner } from "#/components/ui/spinner";
import { ImageUpload } from "#/components/common/image-upload";
import { z } from "zod";
import { Button } from "#/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Switch } from "#/components/ui/switch";
import type { IBanner, ICreateBannerPayload } from "#/features/common/types/banner";

const bannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  imageUrl: z.string().min(1, "Image is required"),
  linkUrl: z.string(),
  category: z.string(),
  order: z.number(),
  isPublished: z.boolean(),
});

interface BannerFormProps {
  initialValues?: IBanner;
  onSubmit: (values: ICreateBannerPayload) => void;
  isPending: boolean;
}

export function BannerForm({
  initialValues,
  onSubmit,
  isPending,
}: BannerFormProps) {
  const isEdit = !!initialValues;

  const form = useForm({
    defaultValues: {
      title: initialValues?.title ?? "",
      imageUrl: initialValues?.imageUrl ?? "",
      linkUrl: initialValues?.linkUrl ?? "",
      category: initialValues?.category ?? "",
      order: initialValues?.order ?? 0,
      isPublished: initialValues?.isPublished ?? false,
    },
    validators: {
      onSubmit: bannerSchema,
    },
    onSubmit: async ({ value }) => {
      onSubmit(value as ICreateBannerPayload);
    },
  });

  return (
    <form
      id="banner-form"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      <FieldGroup>
        <form.Field
          name="imageUrl"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>Banner Image</FieldLabel>
                <ImageUpload
                  value={field.state.value}
                  onChange={field.handleChange}
                  onRemove={() => field.handleChange("")}
                  folder="banners"
                  label="Upload Banner"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="title"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Banner title"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <div className="grid grid-cols-2 gap-4">
          <form.Field
            name="category"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Category</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="e.g. Home, Courses"
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />

          <form.Field
            name="linkUrl"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Link URL (Optional)</FieldLabel>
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
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <form.Field
            name="order"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Display Order</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />

          <form.Field
            name="isPublished"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field orientation="horizontal" data-invalid={isInvalid}>
                  <Switch
                    id={field.name}
                    name={field.name}
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                    aria-invalid={isInvalid}
                  />
                  <FieldLabel htmlFor={field.name}>Published</FieldLabel>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />
        </div>
      </FieldGroup>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
        children={([isSubmitting, canSubmit]) => (
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || isPending || !canSubmit}
            >
              {(isSubmitting || isPending) && <Spinner />}
              {isEdit ? "Update Banner" : "Create Banner"}
            </Button>
          </div>
        )}
      />
    </form>
  );
}
