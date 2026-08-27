import { useQueryClient } from "@tanstack/react-query";
import { LinkIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const schema = z.object({
	thumbnail: z.string(),
	promotionalVideo: z.string(),
});

const FORM_ID = "course-media-form";

export function MediaTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const canUpdate = useHasPermission("courses", "update");
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			thumbnail: course.thumbnail ?? "",
			promotionalVideo: course.promotionalVideo ?? "",
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<ListCard
			title="Media"
			description="Thumbnail and promotional video."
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
						<form.AppField name="thumbnail">
							{(field) => (
								<field.AttachmentImageField
									label="Course Thumbnail"
									folder="courses"
									uploadLabel="Upload thumbnail"
								/>
							)}
						</form.AppField>

						<form.AppField name="promotionalVideo">
							{(field) => (
								<field.TextField
									label="Promotional Video URL"
									placeholder="https://youtube.com/watch?v=…"
									description="A YouTube or Vimeo link, or a direct link to a video file."
									prefix={<LinkIcon />}
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</fieldset>
			</form>
		</ListCard>
	);
}
