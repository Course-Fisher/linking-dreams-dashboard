import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import { ScrollArea } from "#/components/ui/scroll-area";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";

const schema = z.object({
	isPublished: z.boolean(),
	isFeatured: z.boolean(),
});

export function SettingsTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useForm({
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
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="flex flex-col gap-4"
					>
						<FieldGroup>
							<form.Field name="isPublished">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<FieldLabel htmlFor={field.name}>
											<Field orientation="horizontal" data-invalid={isInvalid}>
												<FieldContent>
													<FieldTitle>Published</FieldTitle>
													<FieldDescription>
														Draft or Published
													</FieldDescription>
												</FieldContent>
												<Switch
													id={field.name}
													name={field.name}
													checked={field.state.value}
													onCheckedChange={field.handleChange}
													aria-invalid={isInvalid}
												/>
											</Field>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</FieldLabel>
									);
								}}
							</form.Field>

							<form.Field name="isFeatured">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<FieldLabel htmlFor={field.name}>
											<Field orientation="horizontal" data-invalid={isInvalid}>
												<FieldContent>
													<FieldTitle>Featured</FieldTitle>
													<FieldDescription>Featured course</FieldDescription>
												</FieldContent>
												<Switch
													id={field.name}
													name={field.name}
													checked={field.state.value}
													onCheckedChange={field.handleChange}
													aria-invalid={isInvalid}
												/>
											</Field>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</FieldLabel>
									);
								}}
							</form.Field>
						</FieldGroup>

						<Button type="submit" disabled={updateMutation.isPending}>
							{updateMutation.isPending && <Spinner />}
							Save
						</Button>
					</form>
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
