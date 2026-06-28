import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { ScrollArea } from "#/components/ui/scroll-area";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";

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
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Pricing</CardTitle>
			</CardHeader>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-6">
					<form
						id={FORM_ID}
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="pb-2"
					>
						<FieldGroup>
							<form.AppField name="isFree">
								{(field) => (
									<field.SwitchField title="Free" description="Paid or Free" />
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
					</form>
				</ScrollArea>
				<div className="flex justify-end border-t px-6 py-4">
					<form.AppForm>
						<form.SubmitButton
							formId={FORM_ID}
							isPending={updateMutation.isPending}
						>
							Save
						</form.SubmitButton>
					</form.AppForm>
				</div>
			</CardContent>
		</Card>
	);
}
