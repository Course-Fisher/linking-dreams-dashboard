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
	isPublished: z.boolean(),
	isFeatured: z.boolean(),
});

const FORM_ID = "course-settings-form";

export function SettingsTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			isPublished: course.isPublished ?? false,
			isFeatured: course.isFeatured ?? false,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({ id: course.id, data: value });
		},
	});

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Settings</CardTitle>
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
							<form.AppField name="isPublished">
								{(field) => (
									<field.SwitchField
										title="Published"
										description="Draft or Published"
									/>
								)}
							</form.AppField>

							<form.AppField name="isFeatured">
								{(field) => (
									<field.SwitchField
										title="Featured"
										description="Highlight this course across the platform"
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
