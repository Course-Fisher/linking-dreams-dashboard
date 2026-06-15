import { z } from "zod";

export const resourceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  url: z.string().min(1, "URL is required"),
  description: z.string(),
  isFree: z.boolean(),
});

export type ICreateResourcePayload = z.infer<typeof resourceSchema>;
export type IUpdateResourcePayload = Partial<ICreateResourcePayload>;
