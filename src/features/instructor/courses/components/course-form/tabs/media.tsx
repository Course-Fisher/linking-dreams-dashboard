import { useQueryClient } from "@tanstack/react-query";
import { ImageIcon, LinkIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent, CardFooter } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";

const schema = z.object({
	thumbnail: z.string(),
	promotionalVideo: z.string(),
});

const FORM_ID = "course-media-form";

export function MediaTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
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
		<TabCard
			icon={<ImageIcon className="size-5" />}
			title="Media"
			description="Thumbnail and promotional video."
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
						<form.AppField name="thumbnail">
							{(field) => (
								<field.ImageField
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
									placeholder="https://"
									prefix={<LinkIcon />}
								/>
							)}
						</form.AppField>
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
