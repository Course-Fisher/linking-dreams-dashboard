import { useQuery } from "@tanstack/react-query";
import { useAppForm } from "#/components/form";
import { stripHtml } from "#/components/tiptap";
import { FieldDescription, FieldLegend, FieldSet } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	useCreateCourseModule,
	useCreateOfferModule,
	useUpdateCourseModule,
	useUpdateModuleOffer,
} from "#/features/shared/course-modules/mutations";
import { getCourseModulesOptions } from "#/features/shared/course-modules/queries";
import {
	CHOICE_SLOTS,
	filledChoices,
	MIN_FILLED_CHOICES,
	moduleSchema,
} from "#/features/shared/course-modules/schema";
import type { ICreateModulePayload } from "#/features/shared/course-modules/services";
import type {
	ICourseModule,
	IOfferChoice,
} from "#/features/shared/course-modules/types";
import {
	type ModuleDefaults,
	nextModuleDefaults,
} from "#/features/shared/course-modules/utils";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonBasicsArt,
	LinkArt,
	OfferChoicesArt,
	OfferImageArt,
	OfferLayoutArt,
	ScheduleArt,
} from "#/features/shared/courses/components/stepper/illustrations";

const STATUS_OPTIONS = [
	{ label: "Draft", value: "draft" },
	{ label: "Scheduled", value: "scheduled" },
	{ label: "Live", value: "live" },
	{ label: "Completed", value: "completed" },
	{ label: "Cancelled", value: "cancelled" },
];

const OFFER_STATUS_OPTIONS = [
	{ label: "Draft", value: "draft" },
	{ label: "Active", value: "live" },
	{ label: "Ended", value: "completed" },
	{ label: "Cancelled", value: "cancelled" },
];

const OFFER_STATUSES = OFFER_STATUS_OPTIONS.map((o) => o.value);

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
			"A promotional slot in the schedule, an announcement or a set of choices, not a class session.",
	},
];

const LAYOUT_OPTIONS = [
	{
		label: "Info only",
		value: "info",
		description: "Just an announcement, no choices for the student to make.",
	},
	{
		label: "Choices",
		value: "choices",
		description: "A student picks from a short list of options.",
	},
];

function OfferChoicesEditor({
	value,
	onChange,
}: {
	value: IOfferChoice[];
	onChange: (next: IOfferChoice[]) => void;
}) {
	const slots = Array.from({ length: CHOICE_SLOTS }, (_, i) => ({
		key: `choice-slot-${i + 1}`,
		position: i,
		choice: value[i] ?? { id: "", label: "" },
	}));

	return (
		<FieldSet>
			<FieldLegend variant="label">Choices</FieldLegend>
			<FieldDescription>
				What a student can pick. Fill in at least {MIN_FILLED_CHOICES}, leave
				the rest blank to offer fewer.
			</FieldDescription>
			<div className="flex flex-col gap-3">
				{slots.map(({ key, position, choice }) => (
					<Input
						key={key}
						value={choice.label}
						onChange={(e) =>
							onChange(
								slots.map((slot) =>
									slot.position === position
										? { ...slot.choice, label: e.target.value }
										: slot.choice,
								),
							)
						}
						placeholder={`Choice ${position + 1}${
							position < MIN_FILLED_CHOICES ? "" : " (optional)"
						}`}
					/>
				))}
			</div>
		</FieldSet>
	);
}

function stripEmptyChoices(values: ModuleValues): ModuleValues {
	if (values.type !== "offer" || !values.offerData?.choices) return values;
	return {
		...values,
		offerData: {
			...values.offerData,
			choices: filledChoices(values.offerData.choices).map((choice) =>
				choice.id ? choice : { ...choice, id: crypto.randomUUID() },
			),
		},
	};
}

function stripOfferSchedule(values: ModuleValues): ModuleValues {
	if (values.type !== "offer") return values;
	return { ...values, startTime: "", endTime: "" };
}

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

export function ModuleForm(props: ModuleFormProps) {
	const isEdit = !!props.initialValues;

	const { data: existingModules } = useQuery({
		...getCourseModulesOptions(props.courseId),
		enabled: !isEdit,
	});

	const carriedOver = isEdit ? null : nextModuleDefaults(existingModules?.data);

	return (
		<ModuleFormFields
			key={carriedOver ? `carried-${carriedOver.startTime}` : "blank"}
			{...props}
			carriedOver={carriedOver}
		/>
	);
}

function ModuleFormFields({
	courseId,
	initialValues,
	onSubmit: externalSubmit,
	isPending: externalPending,
	onCancel,
	onSuccess,
	canManageOffers = false,
	carriedOver,
}: ModuleFormProps & { carriedOver: ModuleDefaults | null }) {
	const isEdit = !!initialValues;

	const createCourseMutation = useCreateCourseModule(courseId, onSuccess);
	const createOfferMutation = useCreateOfferModule(courseId, onSuccess);
	const updateMutation = useUpdateCourseModule(courseId, onSuccess);
	const updateOfferMutation = useUpdateModuleOffer(courseId, onSuccess);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			joinClassUrl:
				initialValues?.joinClassUrl ?? carriedOver?.joinClassUrl ?? "",
			recordedClassUrl: initialValues?.recordedClassUrl ?? "",
			startTime: initialValues?.startTime ?? carriedOver?.startTime ?? "",
			endTime: initialValues?.endTime ?? carriedOver?.endTime ?? "",
			isPublished: initialValues?.isPublished ?? false,
			status: initialValues?.status ?? "draft",
			type: initialValues?.type ?? "regular",
			offerData: initialValues?.offerData ?? undefined,
		},
		validators: { onSubmit: moduleSchema },
		onSubmit: async ({ value: submitted }) => {
			const value = stripOfferSchedule(stripEmptyChoices(submitted));

			if (externalSubmit) {
				externalSubmit(value);
				return;
			}

			if (initialValues) {
				updateMutation.mutate({ id: initialValues.id, data: value });
				if (value.type === "offer") {
					updateOfferMutation.mutate({
						id: initialValues.id,
						data: { offerData: value.offerData },
					});
				}
			} else if (value.type === "offer" && canManageOffers) {
				createOfferMutation.mutate(value);
			} else {
				createCourseMutation.mutate(value);
			}
		},
	});

	function buildSteps(values: ModuleValues): StepDef<ModuleValues>[] {
		const isOffer = values.type === "offer";
		const layout = values.offerData?.layout;
		const steps: StepDef<ModuleValues>[] = [];

		if (!isEdit && canManageOffers) {
			steps.push({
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
			});
		}

		steps.push({
			key: "details",
			eyebrow: isEdit ? "Edit" : "New",
			title: isEdit
				? "Edit this class"
				: isOffer
					? "Name this offer"
					: "Name this live class",
			description: isOffer
				? "Give it a title and status."
				: carriedOver && !isEdit
					? "Give it a title, schedule, and status. The times carry over from your last class, same slot, next week."
					: "Give it a title, schedule, and status.",
			art: LessonBasicsArt,
			canAdvance: (v) =>
				v.title.trim().length > 0 &&
				!!v.status?.trim() &&
				(!isOffer || OFFER_STATUSES.includes(v.status)) &&
				(isOffer || (!!v.startTime?.trim() && !!v.endTime?.trim())),
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder={isOffer ? "Offer title" : "Live class title"}
								autoFocus
							/>
						)}
					</form.AppField>
					{!isOffer && (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.AppField name="startTime">
								{(field) => <field.DateTimeField label="Start time" />}
							</form.AppField>
							<form.AppField name="endTime">
								{(field) => <field.DateTimeField label="End time" />}
							</form.AppField>
						</div>
					)}
					<form.AppField name="status">
						{(field) => (
							<field.SelectField
								label="Status"
								placeholder="Select status"
								options={isOffer ? OFFER_STATUS_OPTIONS : STATUS_OPTIONS}
							/>
						)}
					</form.AppField>
				</>
			),
		});

		steps.push({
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
		});

		if (isOffer) {
			steps.push({
				key: "offerLayout",
				eyebrow: "Offer",
				title: "How should this offer appear?",
				description:
					"Choose the layout, the next step asks for what it needs.",
				art: OfferLayoutArt,
				canAdvance: (v) => !!v.offerData?.layout,
				render: () => (
					<form.AppField name="offerData.layout">
						{(field) => <field.RadioGroupField options={LAYOUT_OPTIONS} />}
					</form.AppField>
				),
			});

			if (layout === "choices") {
				steps.push({
					key: "offerChoices",
					eyebrow: "Offer",
					title: "Add the choices",
					description: `What a student can pick from, at least ${MIN_FILLED_CHOICES} of the ${CHOICE_SLOTS} slots.`,
					art: OfferChoicesArt,
					canAdvance: (v) =>
						filledChoices(v.offerData?.choices).length >= MIN_FILLED_CHOICES,
					render: () => (
						<form.AppField name="offerData.choices">
							{(field) => (
								<OfferChoicesEditor
									value={field.state.value ?? []}
									onChange={field.handleChange}
								/>
							)}
						</form.AppField>
					),
				});
			}

			steps.push({
				key: "offerImage",
				eyebrow: "Offer",
				title: "Add an image",
				description: "Optional, a banner shown with the offer.",
				art: OfferImageArt,
				canAdvance: () => true,
				render: () => (
					<form.AppField name="offerData.image">
						{(field) => (
							<field.AttachmentImageField
								label="Image"
								folder="course-modules"
								uploadLabel="Upload image"
							/>
						)}
					</form.AppField>
				),
			});
		} else {
			steps.push({
				key: "links",
				eyebrow: "Links",
				title: "Where does it happen?",
				description:
					carriedOver?.joinClassUrl && !isEdit
						? "The join link is the same room as your last class, change it if this one moved. The recording link is left blank; add it once the class has run."
						: "Add the live join link and, once available, the recording link, both optional.",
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
			});
		}

		return steps;
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => {
				const isMutationPending = externalPending
					? externalPending
					: isEdit
						? updateMutation.isPending || updateOfferMutation.isPending
						: values.type === "offer"
							? createOfferMutation.isPending
							: createCourseMutation.isPending;

				return (
					<FormStepper<ModuleValues>
						steps={buildSteps(values)}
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
