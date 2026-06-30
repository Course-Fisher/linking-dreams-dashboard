import { useQueryClient } from "@tanstack/react-query";
import { LinkIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { ScrollArea } from "#/components/ui/scroll-area";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";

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
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Media</CardTitle>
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
