import type { ReactNode } from "react";
import { LoadingArt } from "#/components/shared/empty-state-art";

interface LoadingStateProps {
	/** Full illustration — reuse that feature's own empty-state art component
	 * (e.g. `<CategoriesEmptyArt />`) so loading reads as "that feature," not a
	 * generic spinner. Falls back to a generic illustration when omitted. */
	art?: ReactNode;
	text?: string;
}

export function LoadingState({ art, text = "Loading..." }: LoadingStateProps) {
	return (
		<div className="flex min-h-50 w-full flex-1 flex-col items-center justify-center gap-2">
			<div className="motion-safe:animate-pulse [animation-duration:1.8s]">
				{art ?? <LoadingArt className="w-28" />}
			</div>
			<p className="text-sm text-muted-foreground">{text}</p>
		</div>
	);
}
