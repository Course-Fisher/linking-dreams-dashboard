"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
	type ICreateResourcePayload,
	resourceSchema,
} from "#/features/shared/courses/schemas/resource";
import type { IResource } from "#/features/shared/courses/types/resource";

interface ResourceFormProps {
	initialValues?: IResource;
	onSubmit: (values: ICreateResourcePayload) => void;
	isPending: boolean;
}

export function ResourceForm({
	initialValues,
	onSubmit,
	isPending,
}: ResourceFormProps) {
	const isEdit = !!initialValues;

	const form = useForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			url: initialValues?.url ?? "",
			description: initialValues?.description ?? "",
			isFree: initialValues?.isFree ?? false,
		},
		validators: {
			onSubmit: resourceSchema,
		},
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	return (
		<div className="space-y-6">
			<form
				id="resource-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.Field name="title">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Title</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
										placeholder="Resource title"
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="description">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Description</FieldLabel>
									<Textarea
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Optional description"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="url">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>URL</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
										placeholder="https://..."
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="isFree">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<FieldLabel htmlFor={field.name}>
									<Field orientation="horizontal" data-invalid={isInvalid}>
										<FieldContent>
											<FieldTitle>Free Resource</FieldTitle>
											<FieldDescription>
												Visible to students without enrollment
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
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</FieldLabel>
							);
						}}
					</form.Field>
				</FieldGroup>
			</form>

			<form.Subscribe
				selector={(state) => [state.isSubmitting, state.canSubmit]}
			>
				{([isSubmitting, canSubmit]) => (
					<div className="flex justify-end gap-3">
						<Button
							type="submit"
							form="resource-form"
							disabled={isSubmitting || isPending || !canSubmit}
						>
							{(isSubmitting || isPending) && <Spinner />}
							{isEdit ? "Save" : "Create"}
						</Button>
					</div>
				)}
			</form.Subscribe>
		</div>
	);
}
