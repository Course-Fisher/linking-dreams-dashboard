import { cn } from "#/lib/utils";

/** Theme-aware line-art for the finance empty state. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Finance — a wallet with a coin. */
export function FinanceEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No finance data</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="30"
					y="46"
					width="120"
					height="78"
					rx="12"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<path
					d="M30 46h120a10 10 0 0110 10v10H20V56a10 10 0 0110-10z"
					className="fill-muted/60 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<circle
					cx="140"
					cy="90"
					r="16"
					className="fill-card stroke-primary/40"
					strokeWidth="2"
				/>
				<circle cx="140" cy="90" r="6" className="fill-primary/50" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="60" cy="34" r="15" className="fill-primary" />
				<path
					d="M60 25v18M65 30c0-2.5-2.5-4-5.5-4s-6 1.7-6 4.5c0 6 11.5 2.5 11.5 8.3 0 2.8-3 4.5-6 4.5s-5.5-1.5-5.5-4"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2"
					strokeLinecap="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}
