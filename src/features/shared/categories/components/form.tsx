import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { categoriesKeys } from "#/features/shared/categories/constants";
import {
	useCreateCategory,
	useUpdateCategory,
} from "#/features/shared/categories/mutations";
import type {
	ICategory,
	ICreateCategoryPayload,
} from "#/features/shared/categories/types";

const categorySchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	thumbnail: z.string(),
});

const FORM_ID = "category-form";

interface CategoryFormProps {
	initialValues?: ICategory;
	onSuccess?: () => void;
}

export function CategoryForm({ initialValues, onSuccess }: CategoryFormProps) {
	const queryClient = useQueryClient();
	const isEdit = !!initialValues;

	const createConfig = useCreateCategory();
	const updateConfig = useUpdateCategory();

	const mutation = useMutation({
		mutationFn: isEdit
			? (data: ICreateCategoryPayload) =>
					updateConfig.mutateAsync({ id: String(initialValues.id), data })
			: (data: ICreateCategoryPayload) => createConfig.mutateAsync(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			onSuccess?.();
		},
	});

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			thumbnail: initialValues?.thumbnail ?? "",
		},
		validators: { onSubmit: categorySchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="e.g. Web Development"
							/>
						)}
					</form.AppField>

					<form.AppField name="description">
						{(field) => <field.RichTextField label="Description" />}
					</form.AppField>

					<form.AppField name="thumbnail">
						{(field) => (
							<field.ImageField
								label="Thumbnail"
								folder="categories"
								uploadLabel="Upload thumbnail"
								previewAspect="square"
								previewClassName="max-w-52"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton formId={FORM_ID} isPending={mutation.isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
