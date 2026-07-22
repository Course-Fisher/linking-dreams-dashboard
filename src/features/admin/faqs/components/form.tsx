import { z } from "zod";
import { useAppForm } from "#/components/form";
import { useCreateFaq, useUpdateFaq } from "#/features/admin/faqs/mutations";
import type { IFaq } from "#/features/admin/faqs/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonBasicsArt,
	LessonContentArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";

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

type FaqValues = z.infer<typeof faqSchema>;

interface FaqFormProps {
	initialValues?: IFaq;
	onSuccess?: () => void;
	onCancel?: () => void;
}

export function FaqForm({ initialValues, onSuccess, onCancel }: FaqFormProps) {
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

	const steps: StepDef<FaqValues>[] = [
		{
			key: "question",
			eyebrow: "Question",
			title: "What are students asking?",
			description: "Give it a clear, short question.",
			art: LessonBasicsArt,
			canAdvance: (v) => v.question.trim().length > 0,
			render: () => (
				<form.AppField name="question">
					{(field) => (
						<field.TextField
							label="Question"
							placeholder="e.g. How do I get a refund?"
							autoFocus
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "answer",
			eyebrow: "",
			title: "Write the answer",
			description: "",
			art: LessonContentArt,
			multiline: true,
			fullWidth: true,
			canAdvance: (v) => v.answer.replace(/<[^>]*>/g, "").trim().length > 0,
			render: () => (
				<form.AppField name="answer">
					{(field) => <field.RichTextField />}
				</form.AppField>
			),
		},
		{
			key: "details",
			eyebrow: "Details",
			title: "Group and publish it",
			description:
				"Optionally group related questions and set the display order.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="category">
							{(field) => (
								<field.TextField
									label="Category"
									placeholder="e.g. Payments"
									description="Leave blank for ungrouped."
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
				</>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<FaqValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit" : "Create"}
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
