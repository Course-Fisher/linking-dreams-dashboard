import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function FaqEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No FAQs</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="46"
					y="38"
					width="118"
					height="34"
					rx="10"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<rect
					x="38"
					y="58"
					width="126"
					height="34"
					rx="10"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<rect
					x="30"
					y="78"
					width="134"
					height="36"
					rx="10"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
				<g
					className="stroke-muted-foreground/40"
					strokeWidth="3"
					strokeLinecap="round"
				>
					<line x1="44" y1="90" x2="112" y2="90" />
					<line x1="44" y1="102" x2="86" y2="102" />
				</g>
				<path
					d="M144 92l6 6 6-6"
					className="stroke-muted-foreground/50"
					strokeWidth="3"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</g>

			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="34" r="16" className="fill-primary" />
				<path
					d="M145.6 29.6a4.6 4.6 0 118.8 2c0 3-4.4 3.4-4.4 6.4"
					className="stroke-primary-foreground"
					strokeWidth="2.4"
					strokeLinecap="round"
					fill="none"
				/>
				<circle cx="150" cy="42.6" r="1.9" className="fill-primary-foreground" />
			</g>
		</svg>
	);
}

export function FaqLoadingArt({ className }: ArtProps) {
	return (
		<FaqEmptyArt className={cn("motion-safe:animate-pulse", className)} />
	);
}
