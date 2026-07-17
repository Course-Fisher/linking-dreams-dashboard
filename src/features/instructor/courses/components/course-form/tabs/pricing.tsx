import { useQueryClient } from "@tanstack/react-query";
import { LockIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import {
	coursesKeys,
	sectionsKeys,
} from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z
	.object({
		isFree: z.boolean(),
		price: z.number().min(0),
		discountedPrice: z.number().min(0),
		discountEndsAt: z.string().nullable(),
	})
	// A paid course must carry a real price…
	.refine((v) => v.isFree || v.price > 0, {
		message: "Set a price greater than 0 for a paid course.",
		path: ["price"],
	})
	// …and any discount must sit below it.
	.refine(
		(v) => v.isFree || v.discountedPrice === 0 || v.discountedPrice < v.price,
		{
			message: "Discounted price must be less than the price.",
			path: ["discountedPrice"],
		},
	);

const FORM_ID = "course-pricing-form";

export function PricingTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	// Pricing is immutable once the course is published — unpublish to change it.
	const locked = course.isPublished;

	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
		// A free course cascades isFree/price onto its sections server-side.
		queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
	});

	const form = useAppForm({
		defaultValues: {
			isFree: course.isFree ?? false,
			// API returns numeric columns as strings (e.g. "20000.00"); coerce to
			// number so NumberField (which only renders finite numbers) prefills.
			price: Number(course.price) || 0,
			discountedPrice: Number(course.discountedPrice) || 0,
			discountEndsAt: course.discountEndsAt ?? null,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			// Free ⇔ price 0: clear the stored price (and any promo deadline) rather
			// than just hiding them.
			const data = value.isFree
				? { isFree: true, price: 0, discountedPrice: 0, discountEndsAt: null }
				: { ...value, discountEndsAt: value.discountEndsAt || null };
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
								title="Free Course"
								description="Students can enroll without payment"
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
											<field.TextField
												label="Discount ends at"
												type="datetime-local"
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
