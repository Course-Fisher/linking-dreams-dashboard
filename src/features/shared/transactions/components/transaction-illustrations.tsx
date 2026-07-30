import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function TransactionsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No transactions</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="45"
					y="42"
					width="110"
					height="76"
					rx="8"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<rect
					x="45"
					y="52"
					width="110"
					height="8"
					rx="2"
					className="fill-muted/60"
				/>
				<rect
					x="55"
					y="68"
					width="50"
					height="4"
					rx="2"
					className="fill-muted/40"
				/>
				<rect
					x="55"
					y="78"
					width="70"
					height="4"
					rx="2"
					className="fill-muted/40"
				/>
				<rect
					x="55"
					y="88"
					width="40"
					height="4"
					rx="2"
					className="fill-muted/40"
				/>
				<rect
					x="120"
					y="68"
					width="24"
					height="28"
					rx="4"
					className="fill-muted/30 stroke-muted-foreground/25"
					strokeWidth="1.5"
				/>
				<circle cx="132" cy="82" r="5" className="fill-primary/40" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="60" cy="34" r="14" className="fill-primary" />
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
