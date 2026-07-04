import { cn } from "#/lib/utils";

/** Theme-aware line-art for the instructor dashboard's analytics empty state. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Analytics — a rising bar chart, waiting for its first bars. */
export function AnalyticsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No analytics yet</title>
			<g
				className="stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinecap="round"
			>
				<line x1="40" y1="30" x2="40" y2="120" />
				<line x1="40" y1="120" x2="164" y2="120" />
			</g>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="56"
					y="92"
					width="20"
					height="28"
					rx="4"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<rect
					x="88"
					y="70"
					width="20"
					height="50"
					rx="4"
					className="fill-primary/15 stroke-primary/40"
					strokeWidth="2"
				/>
				<rect
					x="120"
					y="52"
					width="20"
					height="68"
					rx="4"
					className="fill-primary/25 stroke-primary/50"
					strokeWidth="2"
				/>
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="34" r="14" className="fill-primary" />
				<path
					d="M144 38l4-10 4 6 4-4"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.2"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}
