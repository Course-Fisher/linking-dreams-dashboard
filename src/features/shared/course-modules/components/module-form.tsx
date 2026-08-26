import { useQuery } from "@tanstack/react-query";
import { formatISO } from "date-fns";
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
import { FormPanel } from "#/features/shared/courses/components/stepper/form-panel";
import {
	LessonBasicsArt,
	OfferLayoutArt,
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
	{
		label: "Payment",
		value: "payment",
		description: "A payment reminder slot shown in the day-wise strip.",
	},
	{
		label: "Notification",
		value: "notification",
		description: "A general notice shown in the day-wise strip.",
	},
	{
		label: "Ad",
		value: "ad",
		description: "An advertisement slot shown in the day-wise strip.",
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

function mergeDayAndHour(day: string, hour: string): string {
	const [y = 0, mo = 1, d = 1] = day.split("-").map(Number);
	const [h = 0, mi = 0, sec = 0] = hour.split(":").map(Number);
	return formatISO(new Date(y, mo - 1, d, h, mi, sec, 0));
}

function stripEmptySchedule(values: ModuleValues): ICreateModulePayload {
	const { date: _date, ...next } = values;
	if (!next.liveStartedAt?.trim()) delete next.liveStartedAt;
	if (!next.liveEndedAt?.trim()) delete next.liveEndedAt;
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
	const persona = usePersona();

	const createCourseMutation = useCreateCourseModule(courseId, onSuccess);
	const createOfferMutation = useCreateOfferModule(courseId, onSuccess);
	const updateMutation = useUpdateCourseModule(courseId, onSuccess);
	const updateOfferMutation = useUpdateModuleOffer(courseId, onSuccess);
	const { data: courseSchedule } = useQuery(
		getCourseScheduleOptions(persona, courseId),
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: stripHtml(initialValues?.description ?? ""),
			joinClassUrl: initialValues?.joinClassUrl ?? "",
			recordedClassUrl: initialValues?.recordedClassUrl ?? "",
			date: initialValues?.liveStartedAt
				? formatISO(new Date(initialValues.liveStartedAt), {
						representation: "date",
					})
				: "",
			liveStartedAt: initialValues?.liveStartedAt ?? "",
			liveEndedAt: initialValues?.liveEndedAt ?? "",
			isPublished: initialValues?.isPublished ?? false,
			status: initialValues?.status ?? "draft",
			type: initialValues?.type ?? "regular",
			offerData: initialValues?.offerData ?? undefined,
			cancellationReason: initialValues?.cancellationReason ?? "",
		},
		validators: { onSubmit: buildModuleSchema(courseSchedule) },
		onSubmit: async ({ value: submitted }) => {
			const value = stripEmptySchedule(stripEmptyChoices(submitted));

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

	function canSubmit(values: ModuleValues): boolean {
		const isOffer = isSlotType(values.type);
		if (values.title.trim().length === 0) return false;
		if (!values.status?.trim()) return false;
		if (!values.description?.trim()) return false;
		if (isOffer) {
			if (!OFFER_STATUSES.includes(values.status)) return false;
			if (!values.offerData?.layout) return false;
			if (
				values.offerData.layout === "choices" &&
				filledChoices(values.offerData?.choices).length < MIN_FILLED_CHOICES
			) {
				return false;
			}
			return true;
		}
		if (values.status === "cancelled" && !values.cancellationReason?.trim()) {
			return false;
		}
		return !!values.liveStartedAt?.trim() && !!values.liveEndedAt?.trim();
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => {
				const isOffer = isSlotType(values.type);
				const layout = values.offerData?.layout;
				const isMutationPending = externalPending
					? externalPending
					: isEdit
						? updateMutation.isPending || updateOfferMutation.isPending
						: isOffer
							? createOfferMutation.isPending
							: createCourseMutation.isPending;

				return (
					<FormPanel
						art={isOffer ? OfferLayoutArt : LessonBasicsArt}
						eyebrow={isEdit ? "Edit" : isOffer ? "Offer" : "Schedule"}
						title={
							isEdit
								? "Edit this class"
								: isOffer
									? "Create an offer"
									: "Schedule a live class"
						}
						description={
							isOffer
								? "Give it a title, describe it, and choose how it appears."
								: "Give it a title, when it runs, and what it covers."
						}
						submitLabel={isEdit ? "Save" : isOffer ? "Create offer" : "Create"}
						pendingLabel={isEdit ? "Saving…" : "Creating…"}
						isPending={isMutationPending}
						canSubmit={canSubmit(values)}
						onSubmit={() => form.handleSubmit()}
						onCancel={onCancel}
					>
						{!isEdit && canManageOffers && (
							<form.AppField name="type">
								{(field) => (
									<field.RadioGroupField label="Type" options={TYPE_OPTIONS} />
								)}
							</form.AppField>
						)}

						<form.AppField name="title">
							{(field) => (
								<field.TextField
									label="Title"
									placeholder={isOffer ? "Offer title" : "Live class title"}
									autoFocus
								/>
							)}
						</form.AppField>

						<form.AppField name="description">
							{(field) => (
								<field.TextareaField
									label="Description"
									placeholder="What will this session cover?"
									rows={6}
								/>
							)}
						</form.AppField>

						{!isOffer && (
							<>
								<form.AppField
									name="date"
									listeners={{
										onChange: ({ value }) => {
											if (!value) return;
											form.setFieldValue(
												"liveStartedAt",
												mergeDayAndHour(
													value,
													courseSchedule?.startHour ?? DEFAULT_START_HOUR,
												),
											);
											form.setFieldValue(
												"liveEndedAt",
												mergeDayAndHour(
													value,
													courseSchedule?.endHour ?? DEFAULT_END_HOUR,
												),
											);
										},
									}}
								>
									{(field) => (
										<field.DateField
											label="Date"
											description={
												courseSchedule?.startHour && courseSchedule?.endHour
													? `Picking a day sets the window to the course's class hours, ${courseSchedule.startHour.slice(0, 5)}-${courseSchedule.endHour.slice(0, 5)}. Adjust either end below if this one differs.`
													: "Picking a day sets the window to the course's class hours. Adjust either end below if this one differs."
											}
										/>
									)}
								</form.AppField>
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<form.AppField name="liveStartedAt">
										{(field) => <field.DateTimeField label="Starts" />}
									</form.AppField>
									<form.AppField name="liveEndedAt">
										{(field) => <field.DateTimeField label="Ends" />}
									</form.AppField>
								</div>
							</>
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

						{!isOffer && values.status === "cancelled" && (
							<form.AppField name="cancellationReason">
								{(field) => (
									<field.TextField
										label="Reason for cancelling"
										placeholder="e.g. Teacher unwell, class moved to Friday"
									/>
								)}
							</form.AppField>
						)}

						{isOffer && (
							<>
								<form.AppField name="offerData.layout">
									{(field) => (
										<field.RadioGroupField
											label="Layout"
											options={LAYOUT_OPTIONS}
										/>
									)}
								</form.AppField>

								{layout === "choices" && (
									<form.AppField name="offerData.choices">
										{(field) => (
											<OfferChoicesEditor
												value={field.state.value ?? []}
												onChange={field.handleChange}
											/>
										)}
									</form.AppField>
								)}

								<form.AppField name="offerData.image">
									{(field) => (
										<field.AttachmentImageField
											label="Image"
											folder="course-modules"
											uploadLabel="Upload image"
										/>
									)}
								</form.AppField>
							</>
						)}

						{!isOffer && (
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
						)}
					</FormPanel>
				);
			}}
		</form.Subscribe>
	);
}
