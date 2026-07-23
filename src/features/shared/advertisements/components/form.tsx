import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { fetchCourses } from "#/features/admin/courses/services";
import { advertisementsKeys } from "#/features/shared/advertisements/constants";
import {
	useCreateAdvertisement,
	useUpdateAdvertisement,
} from "#/features/shared/advertisements/mutations";
import {
	AD_PLACEMENTS,
	AD_TYPES,
	advertisementSchema,
} from "#/features/shared/advertisements/schema";
import type {
	IAdvertisement,
	ICreateAdvertisementPayload,
} from "#/features/shared/advertisements/types";

interface AdvertisementFormProps {
	initialValues?: IAdvertisement;
	onSuccess?: () => void;
}

export function AdvertisementForm({
	initialValues,
	onSuccess,
}: AdvertisementFormProps) {
	const queryClient = useQueryClient();
	const isEdit = !!initialValues;

	const { data: coursesPage } = useQuery({
		queryKey: ["advertisements-course-options"],
		queryFn: () => fetchCourses({ limit: 100 }),
	});
	const courseOptions =
		coursesPage?.data.map((c) => ({ label: c.title, value: String(c.id) })) ??
		[];

	const createConfig = useCreateAdvertisement();
	const updateConfig = useUpdateAdvertisement();

	const mutation = useMutation({
		mutationFn: (values: ICreateAdvertisementPayload) =>
			isEdit
				? updateConfig.mutationFn({ id: initialValues.id, payload: values })
				: createConfig.mutationFn(values),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: advertisementsKeys.all });
			onSuccess?.();
		},
	});

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			type: initialValues?.type ?? AD_TYPES[0],
			placement: initialValues?.placement ?? AD_PLACEMENTS[0],
			screen: initialValues?.screen ?? "",
			courseId: initialValues?.courseId ? String(initialValues.courseId) : "",
			imageUrl: initialValues?.imageUrl ?? "",
			linkUrl: initialValues?.linkUrl ?? "",
			metadata: initialValues?.metadata
				? JSON.stringify(initialValues.metadata, null, 2)
				: "",
			isPublished: initialValues?.isPublished ?? false,
		},
		validators: { onSubmit: advertisementSchema },
		onSubmit: async ({ value }) => {
			const metadata = value.metadata?.trim()
				? JSON.parse(value.metadata)
				: undefined;

			mutation.mutate({
				title: value.title,
				type: value.type,
				placement: value.placement,
				screen: value.screen || undefined,
				courseId:
					value.placement === "course" && value.courseId
						? Number(value.courseId)
						: undefined,
				imageUrl: value.imageUrl || undefined,
				linkUrl: value.linkUrl || undefined,
				metadata,
				isPublished: value.isPublished,
				order: initialValues?.order ?? 0,
			});
		},
	});

	const placement = useStore(form.store, (s) => s.values.placement);

	return (
		<div className="flex flex-col gap-6">
			<form
				id="advertisement-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="imageUrl">
						{(field) => (
							<field.AttachmentImageField
								label="Image (optional)"
								folder="advertisements"
								uploadLabel="Upload Image"
							/>
						)}
					</form.AppField>

					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Advertisement title"
							/>
						)}
					</form.AppField>

					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="type">
							{(field) => (
								<field.SelectField
									label="Type"
									options={AD_TYPES.map((t) => ({ label: t, value: t }))}
								/>
							)}
						</form.AppField>

						<form.AppField name="placement">
							{(field) => (
								<field.SelectField
									label="Placement"
									options={AD_PLACEMENTS.map((p) => ({ label: p, value: p }))}
								/>
							)}
						</form.AppField>
					</div>

					<form.AppField name="screen">
						{(field) => (
							<field.TextField
								label="Screen"
								placeholder="e.g. home, course-detail, checkout"
								description="Which screen this ad is shown on"
							/>
						)}
					</form.AppField>

					{placement === "course" && (
						<form.AppField name="courseId">
							{(field) => (
								<field.ComboboxField
									label="Course"
									items={courseOptions}
									placeholder="Select a course"
								/>
							)}
						</form.AppField>
					)}

					<form.AppField name="linkUrl">
						{(field) => (
							<field.TextField
								label="Link URL (optional)"
								placeholder="https://..."
							/>
						)}
					</form.AppField>

					<form.AppField name="metadata">
						{(field) => (
							<field.TextareaField
								label="Metadata (optional)"
								placeholder='{"ctaText": "Enroll now"}'
								description="Raw JSON, extra display fields specific to this ad type"
								rows={4}
							/>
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
						formId="advertisement-form"
						isPending={mutation.isPending}
					>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
