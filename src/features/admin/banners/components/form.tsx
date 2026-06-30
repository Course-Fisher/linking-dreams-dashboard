import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { bannersKeys } from "#/features/admin/banners/constants";
import {
	useCreateBanner,
	useUpdateBanner,
} from "#/features/admin/banners/mutations";
import type {
	IBanner,
	ICreateBannerPayload,
} from "#/features/admin/banners/types";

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

	const form = useAppForm({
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
		<div className="flex flex-col gap-6">
			<form
				id="banner-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="imageUrl">
						{(field) => (
							<field.ImageField
								label="Banner Image"
								folder="banners"
								uploadLabel="Upload Banner"
								previewAspect="wide"
							/>
						)}
					</form.AppField>

					<form.AppField name="title">
						{(field) => (
							<field.TextField label="Title" placeholder="Banner title" />
						)}
					</form.AppField>

					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Draft or Published"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton
						formId="banner-form"
						isPending={mutation.isPending}
					>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
