"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { z } from "zod";
import { useAppForm, useFieldContext } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonContentArt,
	QuestionArt,
	QuizArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import {
	useCreateQuiz,
	useUpdateQuiz,
} from "#/features/shared/quizzes/mutations";
import type { IQuiz } from "#/features/shared/quizzes/types";
import {
	toSectionIdPayload,
	WHOLE_COURSE_VALUE,
} from "#/features/shared/sections/constants";
import { useSectionFieldOptions } from "#/features/shared/sections/hooks";

interface OptionDraft {
	text: string;
	isCorrect: boolean;
}
interface QuestionDraft {
	prompt: string;
	points: number;
	options: OptionDraft[];
}
interface QuizDraft {
	title: string;
	description: string;
	passingScore: number;
	isPublished: boolean;
	questions: QuestionDraft[];
	sectionId: string;
}

const emptyOption = (): OptionDraft => ({ text: "", isCorrect: false });
const emptyQuestion = (): QuestionDraft => ({
	prompt: "",
	points: 1,
	options: [emptyOption(), emptyOption()],
});

const quizDraftSchema = z.object({
	title: z.string().min(1, "Title is required").max(255),
	description: z.string(),
	passingScore: z.number().int().min(0).max(100),
	isPublished: z.boolean(),
	sectionId: z.string(),
	questions: z
		.array(
			z.object({
				prompt: z.string(),
				points: z.number().int().min(1),
				options: z.array(
					z.object({ text: z.string(), isCorrect: z.boolean() }),
				),
			}),
		)
		.min(1, "Add at least one question")
		.refine(
			(qs) => qs.every((q) => q.prompt.trim().length > 0),
			"Every question needs a prompt",
		)
		.refine(
			(qs) =>
				qs.every(
					(q) => q.options.filter((o) => o.text.trim().length > 0).length >= 2,
				),
			"Every question needs at least two options",
		)
		.refine(
			(qs) =>
				qs.every((q) =>
					q.options.some((o) => o.isCorrect && o.text.trim().length > 0),
				),
			"Mark at least one option as correct in every question",
		),
});

function toDraft(quiz?: IQuiz): QuizDraft {
	if (!quiz) {
		return {
			title: "",
			description: "",
			passingScore: 70,
			isPublished: false,
			questions: [emptyQuestion()],
			sectionId: WHOLE_COURSE_VALUE,
		};
	}
	return {
		title: quiz.title,
		description: quiz.description ?? "",
		passingScore: quiz.passingScore,
		isPublished: quiz.isPublished,
		sectionId: quiz.sectionId ? String(quiz.sectionId) : WHOLE_COURSE_VALUE,
		questions: quiz.questions.map((q) => ({
			prompt: q.prompt,
			points: q.points,
			options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
		})),
	};
}

function QuestionsEditor() {
	const field = useFieldContext<QuestionDraft[]>();
	const questions = field.state.value;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	const patchQuestion = (qi: number, changes: Partial<QuestionDraft>) =>
		field.handleChange(
			questions.map((q, i) => (i === qi ? { ...q, ...changes } : q)),
		);

	const patchOption = (qi: number, oi: number, changes: Partial<OptionDraft>) =>
		field.handleChange(
			questions.map((q, i) =>
				i === qi
					? {
							...q,
							options: q.options.map((o, j) =>
								j === oi ? { ...o, ...changes } : o,
							),
						}
					: q,
			),
		);

	return (
		<div className="flex flex-col gap-2">
			<div className="flex max-h-[46vh] flex-col gap-4 overflow-y-auto pr-1">
				{questions.map((question, qi) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: drafts have no stable id
					<div key={qi} className="rounded-lg border p-3">
						<div className="mb-2 flex items-center justify-between gap-2">
							<span className="text-sm font-medium">Question {qi + 1}</span>
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								disabled={questions.length === 1}
								onClick={() =>
									field.handleChange(questions.filter((_, i) => i !== qi))
								}
								aria-label={`Remove question ${qi + 1}`}
							>
								<Trash2Icon />
							</Button>
						</div>

						<div className="grid gap-2">
							<Textarea
								value={question.prompt}
								placeholder="Question prompt"
								onChange={(e) => patchQuestion(qi, { prompt: e.target.value })}
							/>
						</div>

						<div className="mt-3 flex items-center gap-2">
							<FieldLabel className="text-xs text-muted-foreground">
								Points
							</FieldLabel>
							<Input
								type="number"
								min={1}
								className="h-8 w-20"
								value={question.points}
								onChange={(e) =>
									patchQuestion(qi, {
										points: Math.max(1, Number(e.target.value)),
									})
								}
							/>
						</div>

						<div className="mt-3 flex flex-col gap-2">
							{question.options.map((option, oi) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: drafts have no stable id
								<div key={oi} className="flex items-center gap-2">
									<Checkbox
										checked={option.isCorrect}
										onCheckedChange={(v) =>
											patchOption(qi, oi, { isCorrect: v === true })
										}
									/>
									<Input
										value={option.text}
										placeholder={`Option ${oi + 1}`}
										onChange={(e) =>
											patchOption(qi, oi, { text: e.target.value })
										}
									/>
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										disabled={question.options.length <= 2}
										onClick={() =>
											patchQuestion(qi, {
												options: question.options.filter((_, j) => j !== oi),
											})
										}
										aria-label={`Remove option ${oi + 1} of question ${qi + 1}`}
									>
										<Trash2Icon />
									</Button>
								</div>
							))}
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="self-start"
								onClick={() =>
									patchQuestion(qi, {
										options: [...question.options, emptyOption()],
									})
								}
							>
								<PlusIcon />
								Add option
							</Button>
						</div>
					</div>
				))}

				<Button
					type="button"
					variant="outline"
					className="self-start"
					onClick={() => field.handleChange([...questions, emptyQuestion()])}
				>
					<PlusIcon />
					Add question
				</Button>
			</div>
			{isInvalid && (
				<Field data-invalid>
					<FieldError errors={field.state.meta.errors} />
				</Field>
			)}
		</div>
	);
}

interface QuizBuilderDialogProps {
	courseId: string;
	quiz?: IQuiz;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function QuizBuilderDialog({
	courseId,
	quiz,
	isOpen,
	onOpenChange,
}: QuizBuilderDialogProps) {
	const sectionOptions = useSectionFieldOptions(courseId);

	const close = () => onOpenChange(false);
	const createMutation = useCreateQuiz(courseId, close);
	const updateMutation = useUpdateQuiz(courseId, String(quiz?.id ?? ""), close);
	const isPending = createMutation.isPending || updateMutation.isPending;

	const form = useAppForm({
		defaultValues: toDraft(quiz),
		validators: { onSubmit: quizDraftSchema },
		onSubmit: async ({ value }) => {
			const payload = {
				...value,
				sectionId: toSectionIdPayload(value.sectionId),
			};
			if (quiz) updateMutation.mutate(payload);
			else createMutation.mutate(payload);
		},
	});

	const steps: StepDef<QuizDraft>[] = [
		{
			key: "title",
			eyebrow: "Details",
			title: "Name this quiz",
			description:
				"Give the quiz a clear title and set the score learners need to pass.",
			art: QuizArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="e.g. Module 1 knowledge check"
							/>
						)}
					</form.AppField>

					<form.AppField name="passingScore">
						{(field) => (
							<field.NumberField
								label="Passing score"
								min={0}
								max={100}
								suffix="%"
								className="w-36"
							/>
						)}
					</form.AppField>

					<form.AppField name="sectionId">
						{(field) => (
							<field.SelectField
								label="Section"
								placeholder="Whole course"
								options={sectionOptions}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "description",
			eyebrow: "Description",
			title: "Describe the quiz",
			description:
				"Optional instructions for learners covering what to expect.",
			art: LessonContentArt,
			canAdvance: () => true,
			multiline: true,
			fullWidth: true,
			render: () => (
				<form.AppField name="description">
					{(field) => <field.RichTextField />}
				</form.AppField>
			),
		},
		{
			key: "questions",
			eyebrow: "Questions",
			title: "Write the questions",
			description:
				"Add each question, mark the correct option(s), and set how many points it's worth.",
			art: QuestionArt,
			canAdvance: (v) => v.questions.some((q) => q.prompt.trim().length > 0),
			multiline: true,
			render: () => (
				<form.AppField name="questions">
					{() => <QuestionsEditor />}
				</form.AppField>
			),
		},
		{
			key: "review",
			eyebrow: "Review",
			title: "Ready to save?",
			description:
				"Review the quiz at a glance. You can publish it from the quiz list once you're happy with it.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.Subscribe selector={(s) => s.values}>
					{(values) => {
						const totalPoints = values.questions.reduce(
							(sum, q) => sum + q.points,
							0,
						);
						return (
							<p className="text-sm text-muted-foreground">
								{values.questions.length} question
								{values.questions.length === 1 ? "" : "s"} · {totalPoints} total
								points · passing score {values.passingScore}%
							</p>
						);
					}}
				</form.Subscribe>
			),
		},
	];

	return (
		<FormDialog
			title={quiz ? "Edit" : "Create"}
			description="Build the quiz, mark the correct option(s), and set a passing score."
			open={isOpen}
			onOpenChange={onOpenChange}
			contentClassName="max-h-[90vh]"
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<QuizDraft>
						steps={steps}
						values={values}
						eyebrow={quiz ? "Edit" : "Create"}
						submitLabel={quiz ? "Save" : "Create"}
						pendingLabel={quiz ? "Saving…" : "Creating…"}
						isPending={isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={close}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
