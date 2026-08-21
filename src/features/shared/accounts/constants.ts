import type { AccountAudience } from "./types";

export const accountsKeys = {
	all: ["accounts"] as const,
	sessions: (audience: AccountAudience, userId: string) =>
		[...accountsKeys.all, audience, userId, "sessions"] as const,
};

export const ACCOUNT_RESOURCE: Record<AccountAudience, string> = {
	student: "students",
	instructor: "instructors",
	member: "organization",
};

export const ACCOUNT_ACTION = "manage_account";
