import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import {
	CouponCodeArt,
	CouponLimitsArt,
	CouponScopeArt,
} from "#/features/admin/coupons/components/coupon-illustrations";
import { couponsKeys } from "#/features/admin/coupons/constants";
import {
	useCreateCoupon,
	useUpdateCoupon,
} from "#/features/admin/coupons/mutations";
import type {
	ICoupon,
	ICreateCouponPayload,
} from "#/features/admin/coupons/types";
import { fetchCourses } from "#/features/admin/courses/services";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { ScheduleArt } from "#/features/shared/courses/components/stepper/illustrations";

const couponSchema = z.object({
	code: z.string().min(3, "Code is required"),
	type: z.enum(["percentage", "fixed"]),
	value: z.number().min(0),
	maxRedemptions: z.number().min(1).nullable(),
	perUserLimit: z.number().min(1),
	minAmount: z.number().min(0).nullable(),
	validFrom: z.string(),
	validUntil: z.string(),
	isActive: z.boolean(),
	courseId: z.string(),
});

type CouponValues = z.infer<typeof couponSchema>;

interface CouponFormProps {
	initialValues?: ICoupon;
	onSuccess?: () => void;
	onCancel?: () => void;
}

export function CouponForm({
	initialValues,
	onSuccess,
	onCancel,
}: CouponFormProps) {
	const queryClient = useQueryClient();
	const isEdit = !!initialValues;

	const { data: coursesPage } = useQuery({
		queryKey: ["coupons-course-options"],
		queryFn: () => fetchCourses({ limit: 100 }),
	});
	const courseOptions =
		coursesPage?.data.map((c) => ({ label: c.title, value: c.id })) ?? [];

	const createConfig = useCreateCoupon();
	const updateConfig = useUpdateCoupon();

	const mutation = useMutation({
		mutationFn: (values: CouponValues) => {
			const payload: ICreateCouponPayload = {
				...values,
				maxRedemptions: values.maxRedemptions ?? undefined,
				minAmount: values.minAmount ?? undefined,
				validFrom: values.validFrom || undefined,
				validUntil: values.validUntil || undefined,
				courseIds: values.courseId ? [Number(values.courseId)] : [],
			};
			return isEdit
				? updateConfig.mutationFn({ id: initialValues.id, payload })
				: createConfig.mutationFn(payload);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: couponsKeys.all });
			onSuccess?.();
		},
	});

	const form = useAppForm({
		defaultValues: {
			code: initialValues?.code ?? "",
			type: initialValues?.type ?? "percentage",
			value: initialValues ? Number(initialValues.value) : 0,
			maxRedemptions: initialValues?.maxRedemptions ?? null,
			perUserLimit: initialValues?.perUserLimit ?? 1,
			minAmount: initialValues?.minAmount
				? Number(initialValues.minAmount)
				: null,
			validFrom: initialValues?.validFrom ?? "",
			validUntil: initialValues?.validUntil ?? "",
			isActive: initialValues?.isActive ?? true,
			courseId: initialValues?.courses[0]
				? String(initialValues.courses[0].courseId)
				: "",
		},
		validators: { onSubmit: couponSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	const steps: StepDef<CouponValues>[] = [
		{
			key: "code",
			eyebrow: "The code",
			title: "What do students type?",
			description:
				"The code is matched case-insensitively, SUMMER25 and summer25 are the same coupon.",
			art: CouponCodeArt,
			canAdvance: (v) =>
				v.code.trim().length >= 3 &&
				v.value > 0 &&
				(v.type !== "percentage" || v.value <= 100),
			render: () => (
				<>
					<form.AppField name="code">
						{(field) => (
							<field.TextField
								label="Code"
								placeholder="SUMMER25"
								description="At least 3 characters."
								autoFocus
							/>
						)}
					</form.AppField>

					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="type">
							{(field) => (
								<field.SelectField
									label="Type"
									options={[
										{ label: "Percentage", value: "percentage" },
										{ label: "Fixed amount", value: "fixed" },
									]}
								/>
							)}
						</form.AppField>

						<form.Subscribe selector={(s) => s.values.type}>
							{(type) => (
								<form.AppField name="value">
									{(field) => (
										<field.NumberField
											label={
												type === "percentage" ? "Percent off" : "Amount off"
											}
											min={0}
											max={type === "percentage" ? 100 : undefined}
											suffix={type === "percentage" ? "%" : undefined}
											prefix={type === "fixed" ? "NPR" : undefined}
										/>
									)}
								</form.AppField>
							)}
						</form.Subscribe>
					</div>
				</>
			),
		},
		{
			key: "limits",
			eyebrow: "Limits",
			title: "How often can it be used?",
			description:
				"A redemption is claimed the moment a student starts checkout, and released again if they abandon it.",
			art: CouponLimitsArt,
			canAdvance: (v) => v.perUserLimit >= 1,
			render: () => (
				<>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="maxRedemptions">
							{(field) => (
								<field.NumberField
									label="Max redemptions"
									description="Leave blank for unlimited"
									min={1}
								/>
							)}
						</form.AppField>

						<form.AppField name="perUserLimit">
							{(field) => (
								<field.NumberField
									label="Per-user limit"
									description="How many times one student may use it"
									min={1}
								/>
							)}
						</form.AppField>
					</div>

					<form.AppField name="minAmount">
						{(field) => (
							<field.NumberField
								label="Minimum purchase amount"
								description="Leave blank for no minimum"
								min={0}
								prefix="NPR"
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "validity",
			eyebrow: "Validity",
			title: "When is it live?",
			description:
				"Leave either date blank to leave that end open, no start means it works immediately, no end means it never expires.",
			art: ScheduleArt,
			canAdvance: (v) =>
				!v.validFrom || !v.validUntil || v.validUntil >= v.validFrom,
			render: () => (
				<>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="validFrom">
							{(field) => (
								<field.DateTimeField
									label="Valid from"
									placeholder="No start, works immediately"
								/>
							)}
						</form.AppField>

						<form.AppField name="validUntil">
							{(field) => (
								<field.DateTimeField
									label="Valid until"
									placeholder="No end, never expires"
								/>
							)}
						</form.AppField>
					</div>

					<form.Subscribe
						selector={(s) => [s.values.validFrom, s.values.validUntil] as const}
					>
						{([from, until]) =>
							from && until && until < from ? (
								<p className="text-xs text-destructive">
									The end date is before the start date.
								</p>
							) : null
						}
					</form.Subscribe>
				</>
			),
		},
		{
			key: "reach",
			eyebrow: "Reach",
			title: "Where does it apply?",
			description:
				"Restrict it to one course, or leave it blank to let it work across the whole platform.",
			art: CouponScopeArt,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="courseId">
						{(field) => (
							<field.ComboboxField
								label="Restrict to course"
								items={courseOptions}
								placeholder="Applies platform-wide if left blank"
							/>
						)}
					</form.AppField>

					<form.AppField name="isActive">
						{(field) => (
							<field.SwitchField
								title="Active"
								description="Inactive coupons are rejected at checkout without being deleted"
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
				<FormStepper<CouponValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit coupon" : "New coupon"}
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
