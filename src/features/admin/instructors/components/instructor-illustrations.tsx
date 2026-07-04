import { cn } from "#/lib/utils";

/** Theme-aware line-art for the instructor pipeline empty states. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Instructor pipeline — a briefcase with an id card. */
export function InstructorsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No instructors</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="80"
					y="30"
					width="40"
					height="18"
					rx="6"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<rect
					x="42"
					y="48"
					width="116"
					height="70"
					rx="12"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<line
					x1="42"
					y1="66"
					x2="158"
					y2="66"
					className="stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<circle
					cx="80"
					cy="94"
					r="12"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
				<circle cx="80" cy="90" r="4.5" className="fill-muted-foreground/35" />
				<path
					d="M71 104c0-5.5 4-8.5 9-8.5s9 3 9 8.5"
					className="fill-muted-foreground/25"
				/>
				<g
					className="stroke-muted-foreground/35"
					strokeWidth="3"
					strokeLinecap="round"
				>
					<line x1="104" y1="88" x2="140" y2="88" />
					<line x1="104" y1="102" x2="128" y2="102" />
				</g>
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="152" cy="36" r="14" className="fill-primary" />
				<path
					d="M146 36.5l4 4 8-8.5"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.4"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}
