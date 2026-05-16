import { useForm } from "@tanstack/react-form";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
	type ICreateSectionPayload,
	sectionSchema,
} from "#/features/common/schemas/section";
import type { ISection } from "../../types";

interface SectionFormProps {
	initialValues?: ISection;
	onSubmit: (values: ICreateSectionPayload) => void;
	isPending: boolean;
}

export function SectionForm({
	initialValues,
	onSubmit,
	isPending,
}: SectionFormProps) {
	const isEdit = !!initialValues;

	const form = useForm({
		defaultValues: {
			title: initialValues?.title || "",
			description: initialValues?.description || "",
			order: initialValues?.order || 1,
			isPublished: initialValues?.isPublished || false,
			isFree: initialValues?.isFree || false,
		},
		validators: {
			// biome-ignore lint/suspicious/noExplicitAny: TanStack Form type mismatch with Zod
			onSubmit: sectionSchema as any,
		},
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	return (
		<div className="space-y-6">
			<form
				id="section-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="max-w-2xl"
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
										placeholder="Section title"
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
										placeholder="Section description"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="order">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Order</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										type="number"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) =>
											field.handleChange(parseInt(e.target.value, 10) || 1)
										}
										aria-invalid={isInvalid}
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
								<Field orientation="horizontal" data-invalid={isInvalid}>
									<Switch
										id={field.name}
										name={field.name}
										checked={field.state.value}
										onCheckedChange={field.handleChange}
										aria-invalid={isInvalid}
									/>
									<FieldLabel htmlFor={field.name}>Is Free</FieldLabel>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="isPublished">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field orientation="horizontal" data-invalid={isInvalid}>
									<Switch
										id={field.name}
										name={field.name}
										checked={field.state.value}
										onCheckedChange={field.handleChange}
										aria-invalid={isInvalid}
									/>
									<FieldLabel htmlFor={field.name}>Published</FieldLabel>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>
				</FieldGroup>
			</form>

			<form.Subscribe
				selector={(state) => [state.isSubmitting, state.canSubmit]}
			>
				{([isSubmitting, canSubmit]) => (
					<Field orientation="horizontal">
						<Button
							type="button"
							variant="outline"
							onClick={() => form.reset()}
							disabled={isSubmitting || isPending}
						>
							Reset
						</Button>

						<Button
							type="submit"
							form="section-form"
							disabled={isSubmitting || isPending || !canSubmit}
						>
							{(isSubmitting || isPending) && <Spinner />}
							{isEdit ? "Save" : "Create"}
						</Button>
					</Field>
				)}
			</form.Subscribe>
		</div>
	);
}
