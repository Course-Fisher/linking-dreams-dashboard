import { GiftIcon } from "lucide-react";
import { useAppForm } from "#/components/form";
import { stripHtml } from "#/components/tiptap";
import {
	useCreateCourseModule,
	useCreateOfferModule,
	useUpdateCourseModule,
} from "#/features/shared/course-modules/mutations";
import { moduleSchema } from "#/features/shared/course-modules/schema";
import type { ICreateModulePayload } from "#/features/shared/course-modules/services";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonBasicsArt,
	LinkArt,
	ScheduleArt,
} from "#/features/shared/courses/components/stepper/illustrations";

function OfferArt({ className }: { className?: string }) {
	return <GiftIcon className={className ?? "size-12 text-muted-foreground"} />;
}

const STATUS_OPTIONS = [
	{ label: "Draft", value: "draft" },
	{ label: "Scheduled", value: "scheduled" },
	{ label: "Live", value: "live" },
	{ label: "Completed", value: "completed" },
	{ label: "Cancelled", value: "cancelled" },
];

const TYPE_OPTIONS = [
	{
		label: "Regular",
		value: "regular",
		description: "A normal live class, students join or watch the recording.",
	},
	{
		label: "Offer",
		value: "offer",
		description:
			"A promotional slot in the schedule, a call-to-action, choices, or announcement, not a class session.",
	},
];

const LAYOUT_OPTIONS = [
	{ label: "Single CTA", value: "cta" },
	{ label: "Choices", value: "choices" },
	{ label: "Info only", value: "info" },
];

interface ModuleFormProps {
	courseId: string;
	initialValues?: ICourseModule;
	onSubmit?: (values: ICreateModulePayload) => void;
	isPending?: boolean;
	onCancel?: () => void;
	onSuccess?: () => void;
	canManageOffers?: boolean;
}

type ModuleValues = ICreateModulePayload;

export function ModuleForm({
	courseId,
	initialValues,
	onSubmit: externalSubmit,
	isPending: externalPending,
	onCancel,
	onSuccess,
	canManageOffers = false,
}: ModuleFormProps) {
	const isEdit = !!initialValues;

	const createCourseMutation = useCreateCourseModule(courseId, onSuccess);
	const createOfferMutation = useCreateOfferModule(courseId, onSuccess);
	const updateMutation = useUpdateCourseModule(courseId, onSuccess);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			joinClassUrl: initialValues?.joinClassUrl ?? "",
			recordedClassUrl: initialValues?.recordedClassUrl ?? "",
			startTime: initialValues?.startTime ?? "",
			endTime: initialValues?.endTime ?? "",
			isPublished: initialValues?.isPublished ?? false,
			status: initialValues?.status ?? "draft",
			type: initialValues?.type ?? "regular",
			offerData: initialValues?.offerData ?? undefined,
		},
		validators: { onSubmit: moduleSchema },
		onSubmit: async ({ value }) => {
			if (externalSubmit) {
				externalSubmit(value);
				return;
			}

			if (initialValues) {
				updateMutation.mutate({ id: initialValues.id, data: value });
			} else if (value.type === "offer" && canManageOffers) {
				createOfferMutation.mutate(value);
			} else {
				createCourseMutation.mutate(value);
			}
		},
	});

	const steps: StepDef<ModuleValues>[] = [
		...(canManageOffers
			? [
					{
						key: "type",
						eyebrow: isEdit ? "Edit" : "New",
						title: "What kind of live class is this?",
						description:
							"Choose how this slot behaves, the rest of the form follows from it.",
						art: LessonBasicsArt,
						canAdvance: () => true,
						render: () => (
							<form.AppField name="type">
								{(field) => <field.RadioGroupField options={TYPE_OPTIONS} />}
							</form.AppField>
						),
					} satisfies StepDef<ModuleValues>,
				]
			: []),
		{
			key: "details",
			eyebrow: isEdit ? "Edit" : "New",
			title: isEdit ? "Edit this class" : "Name this live class",
			description: "Give it a title, schedule, and status.",
			art: LessonBasicsArt,
			canAdvance: (v) =>
				v.title.trim().length > 0 &&
				!!v.startTime?.trim() &&
				!!v.endTime?.trim() &&
				!!v.status?.trim(),
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Live class title"
								autoFocus
							/>
						)}
					</form.AppField>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="startTime">
							{(field) => <field.DateTimeField label="Start time" />}
						</form.AppField>
						<form.AppField name="endTime">
							{(field) => <field.DateTimeField label="End time" />}
						</form.AppField>
					</div>
					<form.AppField name="status">
						{(field) => (
							<field.SelectField
								label="Status"
								placeholder="Select status"
								options={STATUS_OPTIONS}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "description",
			eyebrow: "",
			title: "What will this session cover?",
			description: "",
			art: ScheduleArt,
			fullWidth: true,
			multiline: true,
			canAdvance: (v) => stripHtml(v.description).trim().length > 0,
			render: () => (
				<form.AppField name="description">
					{(field) => (
						<field.RichTextField minHeightClassName="min-h-[160px]" />
					)}
				</form.AppField>
			),
		},
		{
			key: "links",
			eyebrow: "Links",
			title: "Where does it happen?",
			description:
				"Add the live join link and, once available, the recording link, both optional.",
			art: LinkArt,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="joinClassUrl">
						{(field) => (
							<field.TextField
								label="Join class URL"
								placeholder="https://..."
							/>
						)}
					</form.AppField>
					<form.AppField name="recordedClassUrl">
						{(field) => (
							<field.TextField
								label="Recording URL"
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
			{(values) => {
				const showOfferStep = values.type === "offer" && canManageOffers;

				const dynamicSteps: StepDef<ModuleValues>[] = showOfferStep
					? [
							...steps,
							{
								key: "offer",
								eyebrow: "Offer",
								title: "Configure the offer",
								description:
									"Set the CTA, choices, and layout for this offer module.",
								art: OfferArt,
								canAdvance: () => true,
								render: () => (
									<>
										<form.AppField name="offerData.ctaText">
											{(field) => (
												<field.TextField
													label="CTA text"
													placeholder="Enrol Now - 50% Off"
												/>
											)}
										</form.AppField>
										<form.AppField name="offerData.ctaUrl">
											{(field) => (
												<field.TextField
													label="CTA URL"
													placeholder="https://..."
												/>
											)}
										</form.AppField>
										<form.AppField name="offerData.layout">
											{(field) => (
												<field.SelectField
													label="Layout"
													placeholder="Select layout"
													options={LAYOUT_OPTIONS}
												/>
											)}
										</form.AppField>
										<form.AppField name="offerData.image">
											{(field) => (
												<field.TextField
													label="Image URL"
													placeholder="Cloudinary public ID"
												/>
											)}
										</form.AppField>
									</>
								),
							},
						]
					: steps;

				const isMutationPending = externalPending
					? externalPending
					: isEdit
						? updateMutation.isPending
						: values.type === "offer"
							? createOfferMutation.isPending
							: createCourseMutation.isPending;

				return (
					<FormStepper<ModuleValues>
						steps={dynamicSteps}
						values={values}
						eyebrow={
							isEdit ? "Edit" : values.type === "offer" ? "Offer" : "Schedule"
						}
						submitLabel={
							isEdit
								? "Save"
								: values.type === "offer"
									? "Create offer"
									: "Create"
						}
						pendingLabel={isEdit ? "Saving…" : "Creating…"}
						isPending={isMutationPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onCancel?.()}
					/>
				);
			}}
		</form.Subscribe>
	);
}
