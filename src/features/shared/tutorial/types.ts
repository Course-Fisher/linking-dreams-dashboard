import type { ReactNode } from "react";

export type TourPlacement = "top" | "bottom" | "left" | "right";

export interface TourStep {
	target?: string;
	eyebrow?: string;
	title: string;
	content: ReactNode;
	placement?: TourPlacement;
}

export interface TourConfig {
	id: string;
	steps: TourStep[];
}
