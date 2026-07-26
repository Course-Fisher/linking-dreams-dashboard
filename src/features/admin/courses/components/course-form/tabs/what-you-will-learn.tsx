import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import {
	FieldGroup,
	FieldLegend,
	FieldSeparator,
	FieldSet,
} from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const schema = z.object({
	whatYouWillLearn: z.string(),
	hasCertificate: z.boolean(),
});

const FORM_ID = "course-what-you-will-learn-form";

export function WhatYouWillLearnTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const canUpdate = useHasPermission("courses", "update");
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			whatYouWillLearn: course.whatYouWillLearn ?? "",
			hasCertificate: course.hasCertificate ?? false,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<ListCard
			title="What You'll Learn"
			description="The learning outcomes students see on the course landing page."
			footer={
				canUpdate && (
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
				<fieldset disabled={!canUpdate} className="contents">
					<FieldGroup>
						<form.AppField name="whatYouWillLearn">
							{(field) => <field.RichTextField />}
						</form.AppField>
					</FieldGroup>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Certificate</FieldLegend>
						<FieldGroup>
							<form.AppField name="hasCertificate">
								{(field) => (
									<field.SwitchField
										title="Certificate of completion"
										description="Students receive a certificate upon finishing the course."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>
				</fieldset>
			</form>
		</ListCard>
	);
}
