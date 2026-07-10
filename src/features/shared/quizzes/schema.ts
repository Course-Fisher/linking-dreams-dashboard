import { z } from "zod";

export const quizOptionSchema = z.object({
	text: z.string().min(1, "Option text is required").max(500),
	isCorrect: z.boolean().default(false),
});

export const quizQuestionSchema = z.object({
	prompt: z.string().min(1, "Question prompt is required"),
	points: z.number().int().min(1).default(1),
	options: z
		.array(quizOptionSchema)
		.min(2, "Add at least two options")
		.refine((opts) => opts.some((o) => o.isCorrect), {
			message: "Mark at least one option as correct",
		}),
});

export const quizSchema = z.object({
	title: z.string().min(1, "Title is required").max(255),
	description: z.string().optional(),
	passingScore: z.number().int().min(0).max(100).default(70),
	isPublished: z.boolean().default(false),
	questions: z.array(quizQuestionSchema).min(1, "Add at least one question"),
	// Section-scope this quiz; omit for a course-wide quiz.
	sectionId: z.number().optional(),
});

export type IQuizOptionPayload = z.infer<typeof quizOptionSchema>;
export type IQuizQuestionPayload = z.infer<typeof quizQuestionSchema>;
export type ICreateQuizPayload = z.infer<typeof quizSchema>;
export type IUpdateQuizPayload = Partial<ICreateQuizPayload>;
