import { useQueryClient } from "@tanstack/react-query";
import { LightbulbIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z.object({
	whatYouWillLearn: z.array(z.string()),
});

const FORM_ID = "course-what-you-will-learn-form";

export function WhatYouWillLearnTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			whatYouWillLearn: course.whatYouWillLearn ?? [],
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<ListCard
			icon={<LightbulbIcon className="size-5" />}
			title="What You'll Learn"
			description="The learning outcomes students see on the course landing page."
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
					<form.AppField name="whatYouWillLearn">
						{(field) => (
							<field.StringListField
								label="What you'll learn"
								placeholder="e.g. Build a REST API from scratch"
								addLabel="Add learning outcome"
								tooltip="Bullet points shown on the course landing page describing outcomes students will gain."
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>
		</ListCard>
	);
}
