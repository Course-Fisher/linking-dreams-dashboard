import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { useCreateFaq, useUpdateFaq } from "#/features/admin/faqs/mutations";
import type { IFaq } from "#/features/admin/faqs/types";

const faqSchema = z.object({
	question: z
		.string()
		.trim()
		.min(1, "Question is required")
		.max(500, "Question must be 500 characters or fewer"),
	answer: z
		.string()
		.refine((value) => value.replace(/<[^>]*>/g, "").trim().length > 0, {
			message: "Answer is required",
		}),
	category: z.string().max(100, "Category must be 100 characters or fewer"),
	order: z.number().int("Order must be a whole number").min(0),
	isPublished: z.boolean(),
});

const FORM_ID = "faq-form";

interface FaqFormProps {
	initialValues?: IFaq;
	onSuccess?: () => void;
}

export function FaqForm({ initialValues, onSuccess }: FaqFormProps) {
	const isEdit = !!initialValues;
	const createMutation = useCreateFaq(onSuccess);
	const updateMutation = useUpdateFaq(onSuccess);
	const isPending = createMutation.isPending || updateMutation.isPending;

	const form = useAppForm({
		defaultValues: {
			question: initialValues?.question ?? "",
			answer: initialValues?.answer ?? "",
			category: initialValues?.category ?? "",
			order: initialValues?.order ?? 0,
			isPublished: initialValues?.isPublished ?? false,
		},
		validators: { onSubmit: faqSchema },
		onSubmit: async ({ value }) => {
			const payload = {
				...value,
				question: value.question.trim(),
				category: value.category.trim() || undefined,
			};

			if (isEdit) {
				updateMutation.mutate({ id: initialValues.id, payload });
			} else {
				createMutation.mutate(payload);
			}
		},
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="question">
						{(field) => (
							<field.TextField
								label="Question"
								placeholder="e.g. How do I get a refund?"
							/>
						)}
					</form.AppField>

					<form.AppField name="answer">
						{(field) => <field.RichTextField label="Answer" />}
					</form.AppField>

					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="category">
							{(field) => (
								<field.TextField
									label="Category"
									placeholder="e.g. Payments"
									description="Groups related questions together. Leave blank for ungrouped."
								/>
							)}
						</form.AppField>
						<form.AppField name="order">
							{(field) => (
								<field.NumberField
									label="Order"
									min={0}
									description="Lower numbers appear first."
								/>
							)}
						</form.AppField>
					</div>

					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Unpublished entries stay hidden from students."
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton formId={FORM_ID} isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
