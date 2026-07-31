import { useQuery } from "@tanstack/react-query";
import { GiftIcon, PlusIcon, XIcon } from "lucide-react";
import { useAppForm } from "#/components/form";
import { Combobox } from "#/components/shared/combobox";
import { stripHtml } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { getCouponsPageOptions } from "#/features/admin/coupons/queries";
import {
	useCreateCourseModule,
	useCreateOfferModule,
	useUpdateCourseModule,
} from "#/features/shared/course-modules/mutations";
import { moduleSchema } from "#/features/shared/course-modules/schema";
import type { ICreateModulePayload } from "#/features/shared/course-modules/services";
import type {
	ICourseModule,
	IOfferChoice,
} from "#/features/shared/course-modules/types";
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
	{
		label: "Call to action",
		value: "cta",
		description: 'One button linking out, e.g. "Enrol now, 50% off".',
	},
	{
		label: "Choices",
		value: "choices",
		description:
			"A student picks from a few options, each optionally tied to a coupon.",
	},
	{
		label: "Info only",
		value: "info",
		description: "Just an announcement, no button, no choices.",
	},
];

function OfferChoicesEditor({
	value,
	onChange,
}: {
	value: IOfferChoice[];
	onChange: (next: IOfferChoice[]) => void;
}) {
	const { data: couponsPage } = useQuery(
		getCouponsPageOptions({ isActive: true }),
	);
	const couponOptions = (couponsPage?.data ?? []).map((coupon) => ({
		label: coupon.code,
		value: String(coupon.id),
	}));

	function updateChoice(index: number, patch: Partial<IOfferChoice>) {
		onChange(
			value.map((choice, i) =>
				i === index ? { ...choice, ...patch } : choice,
			),
		);
	}
	function removeChoice(index: number) {
		onChange(value.filter((_, i) => i !== index));
	}
	function addChoice() {
		onChange([...value, { id: crypto.randomUUID(), label: "" }]);
	}

	return (
		<FieldSet>
			<FieldLegend variant="label">Choices</FieldLegend>
			<FieldDescription>
				What a student can pick, each one can optionally apply a coupon.
			</FieldDescription>
			<div className="flex flex-col gap-3">
				{value.map((choice, index) => (
					<div
						key={choice.id}
						className="flex items-start gap-2 rounded-lg border p-3"
					>
						<div className="flex flex-1 flex-col gap-2">
							<Input
								value={choice.label}
								onChange={(e) => updateChoice(index, { label: e.target.value })}
								placeholder="Choice label"
							/>
							<Input
								value={choice.description ?? ""}
								onChange={(e) =>
									updateChoice(index, { description: e.target.value })
								}
								placeholder="Description (optional)"
							/>
							<Combobox
								items={couponOptions}
								value={choice.couponId ? String(choice.couponId) : undefined}
								onSelect={(v) =>
									updateChoice(index, {
										couponId: v ? Number(v) : undefined,
									})
								}
								placeholder="Attach a coupon (optional)"
								emptyText="No active coupons"
							/>
						</div>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={() => removeChoice(index)}
							aria-label="Remove choice"
						>
							<XIcon className="size-4" />
						</Button>
					</div>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="w-fit"
					onClick={addChoice}
				>
					<PlusIcon className="size-4" />
					Add choice
				</Button>
			</div>
		</FieldSet>
	);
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

	function buildSteps(values: ModuleValues): StepDef<ModuleValues>[] {
		const isOffer = values.type === "offer" && canManageOffers;
		const layout = values.offerData?.layout;
		const steps: StepDef<ModuleValues>[] = [];

		if (canManageOffers) {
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
				: "Give it a title, schedule, and status.",
			art: LessonBasicsArt,
			canAdvance: (v) =>
				v.title.trim().length > 0 &&
				!!v.status?.trim() &&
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
								options={STATUS_OPTIONS}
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
				art: OfferArt,
				canAdvance: (v) => !!v.offerData?.layout,
				render: () => (
					<form.AppField name="offerData.layout">
						{(field) => <field.RadioGroupField options={LAYOUT_OPTIONS} />}
					</form.AppField>
				),
			});

			steps.push({
				key: "offerContent",
				eyebrow: "Offer",
				title:
					layout === "cta"
						? "Set up the call-to-action"
						: layout === "choices"
							? "Add the choices"
							: "Add an image",
				description:
					layout === "cta"
						? "Where the button sends a student, plus an optional image."
						: layout === "choices"
							? "What a student can pick, plus an optional image."
							: "An optional image for the announcement.",
				art: OfferArt,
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
						{layout === "cta" && (
							<form.AppField name="offerData.ctaUrl">
								{(field) => (
									<field.TextField label="CTA URL" placeholder="https://..." />
								)}
							</form.AppField>
						)}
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
					</>
				),
			});
		} else {
			steps.push({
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
						? updateMutation.isPending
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
