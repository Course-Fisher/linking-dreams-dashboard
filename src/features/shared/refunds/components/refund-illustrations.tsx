import { cn } from "#/lib/utils";

/** Theme-aware line-art for the refunds empty state. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Refunds — money looping back. */
export function RefundEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No refund requests</title>
			<circle
				cx="100"
				cy="74"
				r="46"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<path
					d="M92 54v40M108 62c0-6-7-10-16-10s-18 5-18 13c0 17 34 8 34 24 0 8-9 13-18 13s-16-4-16-11"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
					fill="none"
				/>
			</g>
			<path
				d="M148 46a46 46 0 010 56"
				className="stroke-primary/50"
				strokeWidth="2.5"
				strokeDasharray="2 8"
				strokeLinecap="round"
			/>
			<path d="M150 36l6 16-16-4z" className="fill-primary/50" />
		</svg>
	);
}
