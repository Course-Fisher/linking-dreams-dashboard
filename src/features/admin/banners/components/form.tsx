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
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import type {
  IBanner,
  ICreateBannerPayload,
} from "#/features/common/types/banner";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  bannersKeys,
  useCreateBanner,
  useUpdateBanner,
} from "../../api/banners";

const bannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  imageUrl: z.string().min(1, "Image is required"),
  isPublished: z.boolean(),
});

interface BannerFormProps {
  initialValues?: IBanner;
  onSuccess?: () => void;
}

export function BannerForm({ initialValues, onSuccess }: BannerFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!initialValues;

  const createConfig = useCreateBanner();
  const updateConfig = useUpdateBanner();

  const mutation = useMutation({
    mutationFn: isEdit
      ? (values: ICreateBannerPayload) =>
          updateConfig.mutationFn({ id: initialValues.id, payload: values })
      : createConfig.mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bannersKeys.all });
      onSuccess?.();
    },
  });

  const form = useForm({
    defaultValues: {
      title: initialValues?.title ?? "",
      imageUrl: initialValues?.imageUrl ?? "",
      isPublished: initialValues?.isPublished ?? false,
    },
    validators: { onSubmit: bannerSchema },
    onSubmit: async ({ value }) => {
      mutation.mutate(value as ICreateBannerPayload);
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
        <form.Field name="imageUrl">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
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
        </form.Field>

        <form.Field name="title">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                <Textarea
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
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </FieldLabel>
            );
          }}
        </form.Field>
      </FieldGroup>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
      >
        {([isSubmitting, canSubmit]) => (
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || mutation.isPending || !canSubmit}
            >
              {(isSubmitting || mutation.isPending) && <Spinner />}
              {isEdit ? "Save" : "Create"}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
