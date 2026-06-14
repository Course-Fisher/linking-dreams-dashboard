import * as z from "zod";

export const verifyTransactionSchema = z.object({
	adminRemarks: z
		.string()
		.min(1, "Please provide a reason for the decision.")
		.max(500)
		.optional(),
});

export type VerifyTransactionSchema = z.infer<typeof verifyTransactionSchema>;
