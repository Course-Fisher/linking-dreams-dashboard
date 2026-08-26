import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	subtitle: z.string(),
	description: z.string(),
});

const FORM_ID = "course-info-form";

export function InfoTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			title: course.title ?? "",
			subtitle: course.subtitle ?? "",
			description: course.description ?? "",
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<ListCard
			title="Basic Information"
			description="Title and description."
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
					<form.AppField name="title">
						{(field) => (
							<field.TextField label="Title" placeholder="Course title" />
						)}
					</form.AppField>

					<form.AppField name="subtitle">
						{(field) => (
							<field.TextField
								label="Subtitle"
								placeholder="A one-line tagline shown under the title"
							/>
						)}
					</form.AppField>

					<form.AppField name="description">
						{(field) => (
							<field.RichTextField
								label="Description"
								tooltip="The full overview shown on the course page. Cover who it's for, what it includes, and how it's taught."
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>
		</ListCard>
	);
}
