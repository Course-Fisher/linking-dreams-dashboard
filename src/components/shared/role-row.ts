export type RoleTone = "admin" | "instructor" | "student";

export const ROLE_ROW: Record<RoleTone, string> = {
	admin:
		"border-warning-soft-foreground/40 bg-linear-to-r from-warning-soft to-transparent",
	instructor:
		"border-info-soft-foreground/40 bg-linear-to-r from-info-soft to-transparent",
	student: "bg-muted/40",
};

export const ROLE_AVATAR: Record<RoleTone, string> = {
	admin: "bg-warning-soft text-warning-soft-foreground",
	instructor: "bg-info-soft text-info-soft-foreground",
	student: "bg-muted text-muted-foreground",
};
