import { cn } from "#/lib/utils";

/** Theme-aware line-art for the coupons empty state. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Coupons — a perforated discount ticket. */
export function CouponEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No coupons</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="34"
					y="46"
					width="132"
					height="58"
					rx="12"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<line
					x1="100"
					y1="46"
					x2="100"
					y2="104"
					className="stroke-muted-foreground/25"
					strokeWidth="2"
					strokeDasharray="1 8"
					strokeLinecap="round"
				/>
				<circle cx="100" cy="46" r="7" className="fill-background" />
				<circle cx="100" cy="104" r="7" className="fill-background" />
				<g
					className="stroke-muted-foreground/40"
					strokeWidth="3"
					strokeLinecap="round"
				>
					<line x1="50" y1="66" x2="80" y2="66" />
					<line x1="50" y1="82" x2="72" y2="82" />
				</g>
			</g>
			{/* percent badge */}
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="140" cy="34" r="16" className="fill-primary" />
				<circle cx="134" cy="29" r="2.4" className="fill-primary-foreground" />
				<circle cx="146" cy="39" r="2.4" className="fill-primary-foreground" />
				<line
					x1="134"
					y1="39"
					x2="146"
					y2="29"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.2"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}
