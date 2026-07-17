import { useQueryClient } from "@tanstack/react-query";
import { LockIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys, sectionsKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const schema = z
	.object({
		isFree: z.boolean(),
		price: z.union([z.number().min(0), z.undefined()]),
		discountedPrice: z.union([z.number().min(0), z.undefined()]),
		discountEndsAt: z.string().nullable(),
	})
	.refine((v) => v.isFree || (v.price ?? 0) > 0, {
		message: "Set a price greater than 0 for a paid course.",
		path: ["price"],
	})
	.refine(
		(v) => v.isFree || !v.discountedPrice || v.discountedPrice < (v.price ?? 0),
		{
			message: "Discounted price must be less than the price.",
			path: ["discountedPrice"],
		},
	);

const FORM_ID = "course-pricing-form";

export function PricingTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const canUpdate = useHasPermission("courses", "update");
	const locked = course.isPublished || !canUpdate;

	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
		queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
	});

	const form = useAppForm({
		defaultValues: {
			isFree: course.isFree ?? false,
			price: Number(course.price) || undefined,
			discountedPrice: Number(course.discountedPrice) || undefined,
			discountEndsAt: course.discountEndsAt ?? null,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			const data = value.isFree
				? { isFree: true, price: 0, discountedPrice: 0, discountEndsAt: null }
				: {
						...value,
						price: value.price ?? 0,
						discountedPrice: value.discountedPrice ?? 0,
						discountEndsAt: value.discountEndsAt || null,
					};
			updateMutation.mutate({ id: course.id, data });
		},
	});

	return (
		<ListCard
			title="Pricing"
			description="Set whether this course is free or paid, and any discount."
			footer={
				locked ? undefined : (
					<div className="flex w-full justify-end">
						<form.AppForm>
							<form.SubmitButton
								formId={FORM_ID}
								isPending={updateMutation.isPending}
							>
								Save
							</form.SubmitButton>
						</form.AppForm>
					</div>
				)
			}
		>
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					{locked && (
						<div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-muted-foreground">
							<LockIcon className="mt-0.5 size-4 shrink-0 text-amber-600" />
							<span>
								Pricing is locked because this course is published. Unpublish
								the course to change its price.
							</span>
						</div>
					)}

					<form.AppField name="isFree">
						{(field) => (
							<field.SwitchField
								title="Free"
								description="Paid or Free"
								disabled={locked}
							/>
						)}
					</form.AppField>

					<form.Subscribe selector={(state) => state.values.isFree}>
						{(isFree) =>
							!isFree && (
								<div className="flex flex-col gap-4">
									<div className="grid gap-4 sm:grid-cols-2">
										<form.AppField name="price">
											{(field) => (
												<field.NumberField
													label="Price"
													min={0}
													prefix="$"
													disabled={locked}
												/>
											)}
										</form.AppField>

										<form.AppField name="discountedPrice">
											{(field) => (
												<field.NumberField
													label="Discounted Price"
													min={0}
													prefix="$"
													disabled={locked}
												/>
											)}
										</form.AppField>
									</div>

									<form.AppField name="discountEndsAt">
										{(field) => (
											<field.DateTimeField
												label="Discount ends at"
												placeholder="No deadline"
												description="When the promotional price expires. Leave empty for no deadline."
												disabled={locked}
											/>
										)}
									</form.AppField>
								</div>
							)
						}
					</form.Subscribe>
				</FieldGroup>
			</form>
		</ListCard>
	);
}
