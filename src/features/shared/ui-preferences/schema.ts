import { z } from "zod";

export const uiPreferencesSchema = z.object({
	fontScale: z.enum(["sm", "md", "lg", "xl"]),
	density: z.enum(["compact", "comfortable", "spacious"]),
	radius: z.enum(["none", "sm", "md", "lg", "full"]),
	accent: z.enum([
		"default",
		"teal",
		"blue",
		"violet",
		"rose",
		"amber",
		"emerald",
		"slate",
	]),
	contentWidth: z.enum(["compact", "default", "wide", "full"]),
	reducedMotion: z.boolean(),
});

export const updateUiPreferencesSchema = uiPreferencesSchema.partial();

export type IUpdateUiPreferencesPayload = z.infer<
	typeof updateUiPreferencesSchema
>;
