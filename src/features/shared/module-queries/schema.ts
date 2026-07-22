import { z } from "zod";

export const moduleQueryMessageSchema = z.object({
	body: z.string().min(1, "Message is required"),
});

export type ICreateModuleQueryPayload = z.infer<
	typeof moduleQueryMessageSchema
>;
export type IReplyModuleQueryPayload = z.infer<typeof moduleQueryMessageSchema>;
