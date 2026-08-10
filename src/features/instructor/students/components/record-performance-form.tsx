import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { useCreatePerformanceRecord } from "../detail-mutations";

const CATEGORY_OPTIONS = [
	{ label: "Presentation", value: "presentation" },
	{ label: "Participation", value: "participation" },
	{ label: "Overall", value: "overall" },
];

const FORM_ID = "record-performance-form";

const performanceSchema = z
	.object({
		category: z.enum(["presentation", "participation", "overall"]),
		title: z.string().min(1, "Title is required"),
		score: z.number().min(0, "Score can't be negative").nullable(),
		maxScore: z.number().min(1, "Max score must be at least 1"),
	})
	.refine((v) => v.score === null || v.score <= v.maxScore, {
		message: "Score can't exceed max score",
		path: ["score"],
	});

export function RecordPerformanceForm({
	studentId,
	courseId,
	onSuccess,
}: {
	studentId: string;
	courseId: string;
	onSuccess: () => void;
}) {
	const createMutation = useCreatePerformanceRecord(studentId, onSuccess);

	const form = useAppForm({
		defaultValues: {
			category: "presentation" as "presentation" | "participation" | "overall",
			title: "",
			score: null as number | null,
			maxScore: 100,
		},
		validators: { onSubmit: performanceSchema },
		onSubmit: async ({ value }) => {
			createMutation.mutate({
				courseId: Number(courseId),
				category: value.category,
				title: value.title,
				score: value.score ?? 0,
				maxScore: value.maxScore,
			});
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
					<form.AppField name="category">
						{(field) => (
							<field.SelectField label="Category" options={CATEGORY_OPTIONS} />
						)}
					</form.AppField>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="e.g. Mid-term presentation"
							/>
						)}
					</form.AppField>
					<form.AppField name="score">
						{(field) => <field.NumberField label="Score" min={0} />}
					</form.AppField>
					<form.AppField name="maxScore">
						{(field) => <field.NumberField label="Max score" min={0} />}
					</form.AppField>
				</FieldGroup>
			</form>
			<div className="flex justify-end gap-3">
				<form.AppForm>
					<form.SubmitButton
						formId={FORM_ID}
						isPending={createMutation.isPending}
					>
						Save
					</form.SubmitButton>
				</form.AppForm>
			</div>
		</div>
	);
}
