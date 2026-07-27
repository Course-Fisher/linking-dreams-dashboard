import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppForm } from "#/components/form";
import { fetchCourses } from "#/features/admin/courses/services";
import { advertisementsKeys } from "#/features/shared/advertisements/constants";
import {
	useCreateAdvertisement,
	useUpdateAdvertisement,
} from "#/features/shared/advertisements/mutations";
import {
	AD_PLACEMENTS,
	AD_SCREENS,
	AD_TYPES,
	ANY_SCREEN,
	advertisementSchema,
} from "#/features/shared/advertisements/schema";
import type {
	IAdvertisement,
	ICreateAdvertisementPayload,
} from "#/features/shared/advertisements/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonBasicsArt,
} from "#/features/shared/courses/components/stepper/illustrations";

interface AdvertisementFormProps {
	initialValues?: IAdvertisement;
	onSuccess?: () => void;
	onCancel?: () => void;
}

type AdvertisementValues = ReturnType<typeof advertisementSchema.parse>;

export function AdvertisementForm({
	initialValues,
	onSuccess,
	onCancel,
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
		mutationFn: ({
			payload,
			image,
		}: {
			payload: ICreateAdvertisementPayload;
			image: File | null;
		}) =>
			isEdit
				? updateConfig.mutationFn({ id: initialValues.id, payload, image })
				: createConfig.mutationFn({ payload, image }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: advertisementsKeys.all });
			onSuccess?.();
		},
	});

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			type: (initialValues?.type as (typeof AD_TYPES)[number]) ?? AD_TYPES[0],
			placement:
				(initialValues?.placement as (typeof AD_PLACEMENTS)[number]) ??
				AD_PLACEMENTS[0],
			screen: initialValues?.screen ?? ANY_SCREEN,
			courseId: initialValues?.courseId ? String(initialValues.courseId) : "",
			imageFile: null as File | null,
			linkUrl: initialValues?.linkUrl ?? "",
		},
		validators: { onSubmit: advertisementSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate({
				payload: {
					title: value.title,
					type: value.type,
					placement: value.placement,
					screen: value.screen === ANY_SCREEN ? undefined : value.screen,
					courseId:
						value.placement === "course" && value.courseId
							? Number(value.courseId)
							: undefined,
					linkUrl: value.linkUrl || undefined,
					order: initialValues?.order ?? 0,
				},
				image: value.imageFile,
			});
		},
	});

	const placement = useStore(form.store, (s) => s.values.placement);

	const steps: StepDef<AdvertisementValues>[] = [
		{
			key: "basics",
			eyebrow: "Basics",
			title: "Name this ad",
			description: "Give the advertisement a title.",
			art: LessonBasicsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
					<form.AppField name="imageFile">
						{(field) => (
							<field.ImageFileField
								label="Advertisement Image"
								existingUrl={initialValues?.imageUrl}
								uploadLabel="Upload Image"
							/>
						)}
					</form.AppField>

					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Advertisement title"
								autoFocus
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "targeting",
			eyebrow: "Placement",
			title: "Where should it appear?",
			description: "Choose the ad type, placement, and screen.",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<>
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
							<field.SelectField
								label="Screen"
								description="Which screen this ad is shown on"
								options={[
									{ label: "Any screen", value: ANY_SCREEN },
									...AD_SCREENS.map((s) => ({ label: s, value: s })),
								]}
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
				</>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<AdvertisementValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit" : "Create"}
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={mutation.isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
