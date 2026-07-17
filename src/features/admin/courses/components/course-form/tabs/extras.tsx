import { useQueryClient } from "@tanstack/react-query";
import { SparklesIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";

const schema = z.object({
	hasCertificate: z.boolean(),
	discountEndsAt: z.string().nullable(),
});

const FORM_ID = "course-extras-form";

export function ExtrasTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			hasCertificate: course.hasCertificate ?? false,
			discountEndsAt: course.discountEndsAt ?? null,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({
				id: course.id,
				data: {
					...value,
					// Normalize the cleared calendar ("") back to null.
					discountEndsAt: value.discountEndsAt || null,
				},
			});
		},
	});

	return (
		<ListCard
			icon={<SparklesIcon className="size-5" />}
			title="Extras"
			description="Completion certificate and promotional deadline."
			footer={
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
					<form.AppField name="hasCertificate">
						{(field) => (
							<field.SwitchField
								title="Certificate of completion"
								description="Students receive a certificate upon finishing the course."
							/>
						)}
					</form.AppField>

					<form.AppField name="discountEndsAt">
						{(field) => (
							<field.DateTimeField
								label="Discount ends at"
								placeholder="No deadline"
								description="When the promotional price expires. Leave empty for no deadline."
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>
		</ListCard>
	);
}
