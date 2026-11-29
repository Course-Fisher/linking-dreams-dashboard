import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { useAppForm } from "#/components/form";
import { stripHtml } from "#/components/tiptap";
import { FieldDescription, FieldLegend, FieldSet } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	classDay,
	classInstant,
} from "#/features/shared/course-modules/class-time";
import { toEditorHtml } from "#/features/shared/course-modules/description";
import {
	useCreateCourseModule,
	useCreateOfferModule,
	useUpdateCourseModule,
	useUpdateModuleOffer,
} from "#/features/shared/course-modules/mutations";
import { getCourseModulesOptions } from "#/features/shared/course-modules/queries";
import {
	buildModuleSchema,
	CHOICE_SLOTS,
	filledChoices,
	MIN_FILLED_CHOICES,
} from "#/features/shared/course-modules/schema";
import type { ICreateModulePayload } from "#/features/shared/course-modules/services";
import {
	type ICourseModule,
	type IOfferChoice,
	isSlotType,
} from "#/features/shared/course-modules/types";
import {
	classesToShift,
	lastUsedJoinUrl,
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
import { getCourseScheduleOptions } from "#/features/shared/courses/queries";
import { usePersona } from "#/features/shared/organization/current-access-context";

const STATUS_OPTIONS = [
	{ label: "Draft", value: "draft" },
	{ label: "Upcoming", value: "upcoming" },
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
		label: "Live class",
		value: "regular",
		description:
			"A real teaching session on a set date. Students join live or watch the recording, and it counts toward attendance and progress.",
	},
	{
		label: "Offer",
		value: "offer",
		description:
			"A deal the student can act on, a discount, an upgrade, or a short list of options they pick from. Can be linked to a coupon.",
	},
	{
		label: "Payment",
		value: "payment",
		description:
			"A reminder that money is due, the next instalment or an unpaid balance. Nudges the student to pay, nothing else.",
	},
	{
		label: "Notification",
		value: "notification",
		description:
			"Plain news for the class, a schedule change, an exam date, a holiday. No offer, no payment, no link out.",
	},
	{
		label: "Ad",
		value: "ad",
		description:
			"A promotion for something outside this course, another course, an event, a sponsor. Usually an image and a link.",
	},
];

const SLOT_NOUN: Record<string, string> = {
	regular: "live class",
	offer: "offer",
	payment: "payment reminder",
	notification: "notice",
	ad: "ad",
};

const SLOT_PLACEHOLDER: Record<string, string> = {
	regular: "Live class title",
	offer: "e.g. 20% off the next module",
	payment: "e.g. Second instalment due",
	notification: "e.g. No class on Friday, public holiday",
	ad: "e.g. Advanced Python starts next month",
};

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
	if (!isSlotType(values.type) || !values.offerData?.choices) return values;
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

type ModuleValues = ICreateModulePayload & { date: string };

const DEFAULT_START_HOUR = "09:00:00";
const DEFAULT_END_HOUR = "10:00:00";

function firstError(all: {
	form: { errors: unknown[] };
	fields: Record<string, { errors: unknown[] }>;
}): string | null {
	const messages = [
		...all.form.errors,
		...Object.values(all.fields).flatMap((field) => field.errors),
	]
		.map((error) =>
			typeof error === "string"
				? error
				: ((error as { message?: string })?.message ?? ""),
		)
		.filter(Boolean);

	return messages[0] ?? null;
}

function withClassWindow(
	values: ModuleValues,
	startHour: string,
	endHour: string,
): ModuleValues {
	if (!values.date.trim()) return values;
	if (values.type === "notification") {
		return {
			...values,
			liveStartedAt: classInstant(values.date, "00:00:00"),
			liveEndedAt: "",
		};
	}
	if (isSlotType(values.type)) return values;
	return {
		...values,
		liveStartedAt: classInstant(values.date, startHour),
		liveEndedAt: classInstant(values.date, endHour),
	};
}

function stripEmptySchedule(values: ModuleValues): ICreateModulePayload {
	const { date: _date, ...next } = values;
	if (!next.liveStartedAt?.trim()) delete next.liveStartedAt;
	if (!next.liveEndedAt?.trim()) delete next.liveEndedAt;
	if (next.type !== "notification" || !next.liveStartedAt) {
		delete next.shiftFollowingClasses;
	}
	return next;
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

export function ModuleForm(props: ModuleFormProps) {
	return <ModuleFormFields {...props} />;
}

function ModuleFormFields({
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
	const updateOfferMutation = useUpdateModuleOffer(courseId, onSuccess);
	const persona = usePersona();
	const { data: courseSchedule } = useQuery(
		getCourseScheduleOptions(persona, courseId),
	);

	const { data: existingModules } = useQuery({
		...getCourseModulesOptions(persona, courseId),
		enabled: !initialValues,
	});
	const inheritedJoinUrl = lastUsedJoinUrl(existingModules?.data);

	const startHour = courseSchedule?.startHour ?? DEFAULT_START_HOUR;
	const endHour = courseSchedule?.endHour ?? DEFAULT_END_HOUR;
	const classWindow = `${startHour.slice(0, 5)}-${endHour.slice(0, 5)}`;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: toEditorHtml(initialValues?.description),
			joinClassUrl: initialValues?.joinClassUrl ?? inheritedJoinUrl ?? "",
			recordedClassUrl: initialValues?.recordedClassUrl ?? "",
			locationName: initialValues?.locationName ?? "",
			reportingTime: initialValues?.reportingTime ?? "",
			date: initialValues?.liveStartedAt
				? classDay(initialValues.liveStartedAt)
				: "",
			liveStartedAt: initialValues?.liveStartedAt ?? "",
			liveEndedAt: initialValues?.liveEndedAt ?? "",
			isPublished: initialValues?.isPublished ?? false,
			status: initialValues?.status ?? "draft",
			type: initialValues?.type ?? "regular",
			offerData: initialValues?.offerData ?? undefined,
			cancellationReason: initialValues?.cancellationReason ?? "",
			shiftFollowingClasses: false,
		},
		validators: {
			onSubmit: buildModuleSchema(
				courseSchedule,
				initialValues?.liveStartedAt
					? classDay(initialValues.liveStartedAt)
					: undefined,
			),
		},
		onSubmit: async ({ value: submitted }) => {
			const value = stripEmptySchedule(
				stripEmptyChoices(withClassWindow(submitted, startHour, endHour)),
			);

			if (externalSubmit) {
				externalSubmit(value);
				return;
			}

			if (initialValues) {
				updateMutation.mutate({ id: initialValues.id, data: value });
				if (isSlotType(value.type)) {
					updateOfferMutation.mutate({
						id: initialValues.id,
						data: { offerData: value.offerData },
					});
				}
			} else if (isSlotType(value.type) && canManageOffers) {
				createOfferMutation.mutate(value);
			} else {
				createCourseMutation.mutate(value);
			}
		},
	});

	useEffect(() => {
		if (isEdit || !inheritedJoinUrl) return;
		const field = form.getFieldMeta("joinClassUrl");
		if (field?.isTouched) return;
		if (form.getFieldValue("joinClassUrl")) return;
		form.setFieldValue("joinClassUrl", inheritedJoinUrl);
	}, [form, inheritedJoinUrl, isEdit]);

	function buildSteps(values: ModuleValues): StepDef<ModuleValues>[] {
		const isOffer = isSlotType(values.type);
		const layout = values.offerData?.layout;
		const steps: StepDef<ModuleValues>[] = [];

		if (!isEdit && canManageOffers) {
			steps.push({
				key: "type",
				title: "What goes in this slot?",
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
			title: isEdit
				? `Edit this ${SLOT_NOUN[values.type ?? "regular"] ?? "class"}`
				: `Name this ${SLOT_NOUN[values.type ?? "regular"] ?? "live class"}`,
			art: LessonBasicsArt,
			multiline: true,
			fullWidth: true,
			canAdvance: (v) =>
				v.title.trim().length > 0 && stripHtml(v.description).trim().length > 0,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder={
									SLOT_PLACEHOLDER[values.type ?? "regular"] ??
									"Live class title"
								}
								autoFocus
							/>
						)}
					</form.AppField>
					<form.AppField name="description">
						{(field) => (
							<field.RichTextField
								label="Description"
								minHeightClassName="min-h-[160px]"
							/>
						)}
					</form.AppField>
				</>
			),
		});

		if (isOffer) {
			steps.push({
				key: "offerLayout",
				title: "How should this offer appear?",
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
					title: `Add the choices (at least ${MIN_FILLED_CHOICES} of ${CHOICE_SLOTS})`,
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

			if (values.type === "notification") {
				const toShift = classesToShift(existingModules?.data, values.date);
				steps.push({
					key: "noticeDate",
					title: "Which day is this notice for?",
					art: ScheduleArt,
					canAdvance: () => true,
					render: () => (
						<>
							<form.AppField name="date">
								{(field) => (
									<field.DateField
										label="Day (optional)"
										description="Students see the notice on this day in the class timeline."
									/>
								)}
							</form.AppField>
							{!isEdit && values.date ? (
								<form.AppField name="shiftFollowingClasses">
									{(field) => (
										<field.CheckboxField
											title="No class this day, push later classes forward"
											description={
												toShift > 0
													? `${toShift} class${toShift === 1 ? "" : "es"} from this day on move to the next class day. The last one gets a new day.`
													: "No upcoming classes on or after this day."
											}
											disabled={toShift === 0}
										/>
									)}
								</form.AppField>
							) : null}
						</>
					),
				});
			}

			steps.push({
				key: "offerImage",
				title: "Add an image and a link (optional)",
				art: OfferImageArt,
				canAdvance: () => true,
				render: () => (
					<>
						<form.AppField name="offerData.image">
							{(field) => (
								<field.AttachmentImageField
									label="Image"
									folder="course-modules"
									uploadLabel="Upload image"
								/>
							)}
						</form.AppField>
						<form.AppField name="offerData.ctaUrl">
							{(field) => (
								<field.TextField
									label="Link (optional)"
									placeholder="https://..."
								/>
							)}
						</form.AppField>
					</>
				),
			});
		} else {
			steps.push({
				key: "links",
				title: "When and where does it happen?",
				art: LinkArt,
				canAdvance: (v) => !!v.date?.trim(),
				render: () => (
					<>
						<form.AppField name="date">
							{(field) => (
								<field.DateField
									label="Date"
									description={`Runs ${classWindow}, the course's class hours.`}
								/>
							)}
						</form.AppField>
						<form.AppField name="joinClassUrl">
							{(field) => (
								<field.TextField
									label="Meeting URL"
									placeholder="https://..."
									description={
										!isEdit && inheritedJoinUrl
											? "Carried over from your last class, change it if this one meets somewhere else."
											: undefined
									}
								/>
							)}
						</form.AppField>
						<form.AppField name="locationName">
							{(field) => (
								<field.TextField
									label="Class location (physical classes)"
									placeholder="Leave empty to use the course's default location"
								/>
							)}
						</form.AppField>
						<form.AppField name="reportingTime">
							{(field) => (
								<field.TextField
									label="Reporting time (physical classes)"
									placeholder="e.g. 8:45 AM, leave empty for the course default"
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

		steps.push({
			key: "publish",
			title: "Publish and set the status",
			art: ScheduleArt,
			canAdvance: (v) =>
				!v.isPublished ||
				(!!v.status?.trim() &&
					(!isOffer || OFFER_STATUSES.includes(v.status)) &&
					(isOffer ||
						v.status !== "cancelled" ||
						!!v.cancellationReason?.trim())),
			render: () => (
				<>
					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Published classes are visible to enrolled students."
							/>
						)}
					</form.AppField>
					<form.AppField name="status">
						{(field) => (
							<field.SelectField
								label="Status"
								placeholder="Select status"
								description={
									values.isPublished
										? undefined
										: "Publish this class to set its status."
								}
								disabled={!values.isPublished}
								options={isOffer ? OFFER_STATUS_OPTIONS : STATUS_OPTIONS}
							/>
						)}
					</form.AppField>
					{!isOffer && values.isPublished && (
						<form.Subscribe selector={(s) => s.values.status}>
							{(status) =>
								status === "cancelled" ? (
									<form.AppField name="cancellationReason">
										{(field) => (
											<field.TextField
												label="Reason for cancelling"
												placeholder="e.g. Teacher unwell, class moved to Friday"
											/>
										)}
									</form.AppField>
								) : null
							}
						</form.Subscribe>
					)}
				</>
			),
		});

		return steps;
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => {
				const isSlot = isSlotType(values.type);
				const isMutationPending = externalPending
					? externalPending
					: isEdit
						? updateMutation.isPending || updateOfferMutation.isPending
						: isSlot
							? createOfferMutation.isPending
							: createCourseMutation.isPending;

				return (
					<FormStepper<ModuleValues>
						steps={buildSteps(values)}
						values={values}
						eyebrow={isEdit ? "Edit" : isSlot ? "Offer" : "Schedule"}
						submitLabel={isEdit ? "Save" : isSlot ? "Create offer" : "Create"}
						pendingLabel={isEdit ? "Saving…" : "Creating…"}
						isPending={isMutationPending}
						onComplete={async () => {
							await form.handleSubmit();
							const failure = firstError(form.getAllErrors());
							if (failure) toast.error(failure);
						}}
						onCancel={() => onCancel?.()}
					/>
				);
			}}
		</form.Subscribe>
	);
}
