import { useQueryClient } from "@tanstack/react-query";
import { ListTodoIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z.object({
	requirements: z.array(z.string()),
});

const FORM_ID = "course-requirements-form";

export function RequirementsTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			requirements: course.requirements ?? [],
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<ListCard
			icon={<ListTodoIcon className="size-5" />}
			title="Requirements"
			description="Prerequisites students should meet before taking this course."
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
					<form.AppField name="requirements">
						{(field) => (
							<field.StringListField
								label="Requirements"
								placeholder="e.g. Basic JavaScript knowledge"
								addLabel="Add requirement"
								tooltip="Bullet points listing prerequisites students need before taking this course."
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>
		</ListCard>
	);
}
