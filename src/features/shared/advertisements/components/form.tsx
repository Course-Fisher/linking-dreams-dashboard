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
	AD_FREQUENCY_OPTIONS,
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
	classDay,
	classInstant,
} from "#/features/shared/course-modules/class-time";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonBasicsArt,
	ScheduleArt,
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
			startDate: initialValues?.startsAt
				? classDay(initialValues.startsAt)
				: "",
			endDate: initialValues?.endsAt ? classDay(initialValues.endsAt) : "",
			frequency: initialValues?.frequency ?? "every_open",
			closeDelaySeconds: String(initialValues?.closeDelaySeconds ?? 0),
		},
		validators: { onSubmit: advertisementSchema },
		onSubmit: async ({ value }) => {
			const cleared = isEdit ? null : undefined;
			mutation.mutate({
				payload: {
					title: value.title,
					type: value.type,
					placement: value.placement,
					screen: value.screen === ANY_SCREEN ? cleared : value.screen,
					startsAt: value.startDate
						? classInstant(value.startDate, "00:00:00")
						: cleared,
					endsAt: value.endDate
						? classInstant(value.endDate, "23:59:59")
						: cleared,
					frequency: value.type === "popup" ? value.frequency : "every_open",
					closeDelaySeconds:
						value.type === "popup" ? Number(value.closeDelaySeconds) || 0 : 0,
					courseId:
						value.placement === "course" && value.courseId
							? Number(value.courseId)
							: undefined,
					linkUrl: initialValues ? value.linkUrl : value.linkUrl || undefined,
					order: initialValues?.order ?? 0,
				},
				image: value.imageFile,
			});
		},
	});

	const placement = useStore(form.store, (s) => s.values.placement);
	const type = useStore(form.store, (s) => s.values.type);

	const steps: StepDef<AdvertisementValues>[] = [
		{
			key: "basics",
			title: "Basics",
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
			title: "Placement",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="type">
							{(field) => (
								<field.SelectField
									label="Type"
									description="How the app displays it. Banner is a wide image strip, popup is shown over the screen, inline sits within a list, announcement is a text notice. The app decides the exact look."
									options={AD_TYPES.map((t) => ({ label: t, value: t }))}
								/>
							)}
						</form.AppField>
						<form.AppField name="placement">
							{(field) => (
								<field.SelectField
									label="Placement"
									description="Where on the screen it appears. Top and bottom are the screen edges, center is the middle of the screen, course shows it on a specific course page."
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
		{
			key: "schedule",
			title: type === "popup" ? "Schedule and popup settings" : "Schedule",
			art: ScheduleArt,
			canAdvance: () => true,
			render: () => (
				<>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="startDate">
							{(field) => (
								<field.DateField
									label="Start date (optional)"
									description="Hidden from the app before this day."
								/>
							)}
						</form.AppField>
						<form.AppField name="endDate">
							{(field) => (
								<field.DateField
									label="End date (optional)"
									description="Hidden from the app after this day."
								/>
							)}
						</form.AppField>
					</div>
					{type === "popup" && (
						<div className="grid gap-4 sm:grid-cols-2">
							<form.AppField name="frequency">
								{(field) => (
									<field.SelectField
										label="How often to show it"
										description="Counted per phone."
										options={[...AD_FREQUENCY_OPTIONS]}
									/>
								)}
							</form.AppField>
							<form.AppField name="closeDelaySeconds">
								{(field) => (
									<field.TextField
										label="Close button after (seconds)"
										type="number"
										description="0 shows the close button straight away. Up to 60."
									/>
								)}
							</form.AppField>
						</div>
					)}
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
