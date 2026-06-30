import { z } from "zod";

export const answerSchema = z.object({
	body: z.string().min(1, "Answer cannot be empty"),
});

export type ICreateAnswerPayload = z.infer<typeof answerSchema>;
