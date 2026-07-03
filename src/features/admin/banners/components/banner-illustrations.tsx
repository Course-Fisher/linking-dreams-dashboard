import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function BannerEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No banners</title>
			<rect
				x="44"
				y="30"
				width="120"
				height="60"
				rx="8"
				className="fill-muted/30 stroke-muted-foreground/20"
				strokeWidth="2"
			/>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="30"
					y="46"
					width="140"
					height="74"
					rx="10"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<circle cx="64" cy="74" r="10" className="fill-primary/70" />
				<path
					d="M30 120v-14l26-20 30 22 26-18 34 24v6a4 4 0 01-4 4z"
					className="fill-primary/15 stroke-primary/40"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="40" r="14" className="fill-primary" />
				<line
					x1="150"
					y1="34"
					x2="150"
					y2="46"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<line
					x1="144"
					y1="40"
					x2="156"
					y2="40"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}
