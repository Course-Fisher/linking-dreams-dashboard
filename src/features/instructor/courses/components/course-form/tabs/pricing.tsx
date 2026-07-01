import { useQueryClient } from "@tanstack/react-query";
import { TagIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent, CardFooter } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z.object({
	isFree: z.boolean(),
	price: z.number().min(0),
	discountedPrice: z.number().min(0),
});

const FORM_ID = "course-pricing-form";

export function PricingTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			isFree: course.isFree ?? false,
			price: course.price ?? 0,
			discountedPrice: course.discountedPrice ?? 0,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<TabCard
			icon={<TagIcon className="size-5" />}
			title="Pricing"
			description="Set whether this course is free or paid."
		>
			<form
				className="flex min-h-0 flex-1 flex-col"
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<CardContent className="min-h-0 flex-1 overflow-y-auto pt-5">
					<FieldGroup>
						<form.AppField name="isFree">
							{(field) => (
								<field.SwitchField
									title="Free Course"
									description="Students can enroll without payment"
								/>
							)}
						</form.AppField>

						<form.Subscribe selector={(state) => state.values.isFree}>
							{(isFree) =>
								!isFree && (
									<div className="grid gap-4 sm:grid-cols-2">
										<form.AppField name="price">
											{(field) => (
												<field.NumberField label="Price" min={0} prefix="$" />
											)}
										</form.AppField>

										<form.AppField name="discountedPrice">
											{(field) => (
												<field.NumberField
													label="Discounted Price"
													min={0}
													prefix="$"
												/>
											)}
										</form.AppField>
									</div>
								)
							}
						</form.Subscribe>
					</FieldGroup>
				</CardContent>

				<CardFooter className="shrink-0 justify-end">
					<form.AppForm>
						<form.SubmitButton
							formId={FORM_ID}
							isPending={updateMutation.isPending}
						>
							Save
						</form.SubmitButton>
					</form.AppForm>
				</CardFooter>
			</form>
		</TabCard>
	);
}
