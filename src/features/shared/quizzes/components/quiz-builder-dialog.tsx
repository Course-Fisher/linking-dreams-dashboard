"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { RichTextEditor } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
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
import { quizSchema } from "#/features/shared/quizzes/schema";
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
	/** Section picker value: a section id as a string, or the whole-course sentinel. */
	sectionId: string;
}

const emptyOption = (): OptionDraft => ({ text: "", isCorrect: false });
const emptyQuestion = (): QuestionDraft => ({
	prompt: "",
	points: 1,
	options: [emptyOption(), emptyOption()],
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

interface QuizBuilderDialogProps {
	courseId: string;
	/** Existing quiz (with questions) when editing; omit to create. */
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
	const [draft, setDraft] = useState<QuizDraft>(() => toDraft(quiz));
	const sectionOptions = useSectionFieldOptions(courseId);

	const close = () => onOpenChange(false);
	const createMutation = useCreateQuiz(courseId, close);
	const updateMutation = useUpdateQuiz(courseId, String(quiz?.id ?? ""), close);
	const isPending = createMutation.isPending || updateMutation.isPending;

	const patch = (changes: Partial<QuizDraft>) =>
		setDraft((d) => ({ ...d, ...changes }));

	const patchQuestion = (qi: number, changes: Partial<QuestionDraft>) =>
		setDraft((d) => ({
			...d,
			questions: d.questions.map((q, i) =>
				i === qi ? { ...q, ...changes } : q,
			),
		}));

	const patchOption = (qi: number, oi: number, changes: Partial<OptionDraft>) =>
		setDraft((d) => ({
			...d,
			questions: d.questions.map((q, i) =>
				i === qi
					? {
							...q,
							options: q.options.map((o, j) =>
								j === oi ? { ...o, ...changes } : o,
							),
						}
					: q,
			),
		}));

	const handleSubmit = () => {
		const parsed = quizSchema.safeParse({
			...draft,
			sectionId: toSectionIdPayload(draft.sectionId),
		});
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
			return;
		}
		if (quiz) updateMutation.mutate(parsed.data);
		else createMutation.mutate(parsed.data);
	};

	const totalPoints = draft.questions.reduce((sum, q) => sum + q.points, 0);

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
					<div className="grid gap-2">
						<Label htmlFor="quiz-title">Title</Label>
						<Input
							id="quiz-title"
							value={draft.title}
							placeholder="e.g. Module 1 knowledge check"
							onChange={(e) => patch({ title: e.target.value })}
						/>
					</div>

					<div className="grid gap-2">
						<Label htmlFor="quiz-passing">Passing score (%)</Label>
						<Input
							id="quiz-passing"
							type="number"
							min={0}
							max={100}
							className="w-28"
							value={draft.passingScore}
							onChange={(e) => patch({ passingScore: Number(e.target.value) })}
						/>
					</div>

					<div className="grid gap-2">
						<Label htmlFor="quiz-section">Section</Label>
						<Select
							value={draft.sectionId}
							onValueChange={(value) => patch({ sectionId: value })}
						>
							<SelectTrigger id="quiz-section" className="w-full">
								<SelectValue placeholder="Whole course" />
							</SelectTrigger>
							<SelectContent>
								{sectionOptions.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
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
				<RichTextEditor
					value={draft.description}
					onChange={(value) => patch({ description: value })}
				/>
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
				<div className="flex max-h-[46vh] flex-col gap-4 overflow-y-auto pr-1">
					{draft.questions.map((question, qi) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: drafts have no stable id
						<div key={qi} className="rounded-lg border p-3">
							<div className="mb-2 flex items-center justify-between gap-2">
								<span className="text-sm font-medium">Question {qi + 1}</span>
								<Button
									variant="ghost"
									size="icon-sm"
									disabled={draft.questions.length === 1}
									onClick={() =>
										patch({
											questions: draft.questions.filter((_, i) => i !== qi),
										})
									}
								>
									<Trash2Icon />
								</Button>
							</div>

							<div className="grid gap-2">
								<Textarea
									value={question.prompt}
									placeholder="Question prompt"
									onChange={(e) =>
										patchQuestion(qi, { prompt: e.target.value })
									}
								/>
							</div>

							<div className="mt-3 flex items-center gap-2">
								<Label className="text-xs text-muted-foreground">Points</Label>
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
											variant="ghost"
											size="icon-sm"
											disabled={question.options.length <= 2}
											onClick={() =>
												patchQuestion(qi, {
													options: question.options.filter((_, j) => j !== oi),
												})
											}
										>
											<Trash2Icon />
										</Button>
									</div>
								))}
								<Button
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
						variant="outline"
						className="self-start"
						onClick={() =>
							patch({ questions: [...draft.questions, emptyQuestion()] })
						}
					>
						<PlusIcon />
						Add question
					</Button>
				</div>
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
				<p className="text-sm text-muted-foreground">
					{draft.questions.length} question
					{draft.questions.length === 1 ? "" : "s"} · {totalPoints} total points
					· passing score {draft.passingScore}%
				</p>
			),
		},
	];

	return (
		<FormDialog
			title={quiz ? "Edit quiz" : "Create quiz"}
			description="Build the quiz, mark the correct option(s), and set a passing score."
			open={isOpen}
			onOpenChange={onOpenChange}
			contentClassName="max-h-[90vh]"
		>
			<FormStepper<QuizDraft>
				steps={steps}
				values={draft}
				eyebrow={quiz ? "Edit quiz" : "New quiz"}
				submitLabel={quiz ? "Save changes" : "Create quiz"}
				pendingLabel={quiz ? "Saving…" : "Creating…"}
				isPending={isPending}
				onComplete={handleSubmit}
				onCancel={close}
			/>
		</FormDialog>
	);
}
