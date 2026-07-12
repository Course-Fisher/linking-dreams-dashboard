"use client";

import type { ComponentProps } from "react";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";

interface PublishToggleButtonProps
	extends Omit<ComponentProps<typeof Button>, "children" | "variant"> {
	isPublished: boolean;
	isPending?: boolean;
}

/**
 * Text-only publish/unpublish toggle shared across course sub-resources.
 * Publish is the primary call to action; Unpublish is secondary since it's
 * the less common, semi-destructive direction.
 */
export function PublishToggleButton({
	isPublished,
	isPending,
	...props
}: PublishToggleButtonProps) {
	return (
		<Button
			variant={isPublished ? "secondary" : "default"}
			aria-label={isPublished ? "Unpublish" : "Publish"}
			{...props}
		>
			{isPending && <Spinner data-icon="inline-start" />}
			{isPublished ? "Unpublish" : "Publish"}
		</Button>
	);
}
