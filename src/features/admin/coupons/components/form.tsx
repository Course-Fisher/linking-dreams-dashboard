import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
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

const couponSchema = z.object({
	code: z.string().min(3, "Code is required"),
	type: z.enum(["percentage", "fixed"]),
	value: z.number().min(0),
	// nullable (not optional) — useAppForm's defaultValues must keep these
	// keys present so the fields stay controlled; null means "unset".
	maxRedemptions: z.number().min(1).nullable(),
	perUserLimit: z.number().min(1),
	minAmount: z.number().min(0).nullable(),
	validFrom: z.string(),
	validUntil: z.string(),
	isActive: z.boolean(),
	// ponytail: single-course restriction only (UI simplification) — the
	// backend supports many courses per coupon; add a multi-select if a
	// coupon ever needs to target more than one course.
	courseId: z.string(),
});

interface CouponFormProps {
	initialValues?: ICoupon;
	onSuccess?: () => void;
}

export function CouponForm({ initialValues, onSuccess }: CouponFormProps) {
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
		mutationFn: (values: z.infer<typeof couponSchema>) => {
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
			validFrom: initialValues?.validFrom?.slice(0, 10) ?? "",
			validUntil: initialValues?.validUntil?.slice(0, 10) ?? "",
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

	return (
		<div className="flex flex-col gap-6">
			<form
				id="coupon-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="code">
						{(field) => <field.TextField label="Code" placeholder="SUMMER25" />}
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

						<form.AppField name="value">
							{(field) => <field.NumberField label="Value" min={0} />}
						</form.AppField>
					</div>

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
							{(field) => <field.NumberField label="Per-user limit" min={1} />}
						</form.AppField>
					</div>

					<form.AppField name="minAmount">
						{(field) => (
							<field.NumberField
								label="Minimum purchase amount"
								description="Leave blank for no minimum"
								min={0}
								prefix="$"
							/>
						)}
					</form.AppField>

					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="validFrom">
							{(field) => <field.TextField label="Valid from" type="date" />}
						</form.AppField>

						<form.AppField name="validUntil">
							{(field) => <field.TextField label="Valid until" type="date" />}
						</form.AppField>
					</div>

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
								description="Enabled or disabled"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton
						formId="coupon-form"
						isPending={mutation.isPending}
					>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
