export const PUBLISH_ROW = {
	published:
		"border-success-soft-foreground/40 bg-linear-to-r from-success-soft to-transparent hover:border-success-soft-foreground/70 hover:from-success-soft/80",
	draft:
		"border-muted-foreground/40 bg-linear-to-r from-muted-foreground/20 to-transparent hover:border-muted-foreground/70 hover:from-muted-foreground/30",
} as const;

export const PUBLISH_MEDIA = {
	published:
		"border-success-soft-foreground/40 bg-success-soft text-success-soft-foreground",
	draft: "border-muted-foreground/40 bg-muted text-muted-foreground",
} as const;

export function publishStyle(isPublished?: boolean | null) {
	return isPublished ? "published" : "draft";
}
