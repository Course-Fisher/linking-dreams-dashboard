import { z } from "zod";

export const moduleQueryMessageSchema = z.object({
	content: z.string().min(1, "Message is required"),
	files: z.array(z.object({ url: z.string() })).optional(),
});

export type ICreateModuleQueryPayload = z.infer<
	typeof moduleQueryMessageSchema
>;
export type IReplyModuleQueryPayload = z.infer<typeof moduleQueryMessageSchema>;
