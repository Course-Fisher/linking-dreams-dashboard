import type { ReactNode } from "react";

export type TourPlacement = "top" | "bottom" | "left" | "right";

/** One stop in a guided tour. */
export interface TourStep {
	/**
	 * `data-tour` value of the element to spotlight. Omit for a centered,
	 * targetless step (intro/outro). If the element isn't in the DOM when the
	 * step is reached, the engine falls back to a centered card automatically.
	 */
	target?: string;
	/** Short eyebrow above the title, e.g. "Navigation". */
	eyebrow?: string;
	title: string;
	content: ReactNode;
	/** Preferred side to anchor the card relative to the target. */
	placement?: TourPlacement;
}

export interface TourConfig {
	id: string;
	steps: TourStep[];
}
