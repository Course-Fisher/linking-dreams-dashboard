import { z } from "zod";

export const studentsListSearchSchema = z.object({
	search: z.string().catch("").default(""),
	page: z.number().int().min(1).catch(1).default(1),
	sortBy: z
		.enum(["name", "email", "createdAt"])
		.catch("createdAt")
		.default("createdAt"),
	sortOrder: z.enum(["asc", "desc"]).catch("desc").default("desc"),
});

export type IStudentsListSearch = z.infer<typeof studentsListSearchSchema>;
