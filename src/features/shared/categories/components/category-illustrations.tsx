import { cn } from "#/lib/utils";

/** Theme-aware line-art for the categories empty state. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Categories / taxonomy — stacked tags peeling off a folder. */
export function CategoriesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No categories</title>
			{/* folder */}
			<path
				d="M28 52h34l10 12h76a8 8 0 018 8v46a8 8 0 01-8 8H28a8 8 0 01-8-8V60a8 8 0 018-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			{/* tags */}
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<path
					d="M74 64l30-6a8 8 0 017 3l16 22a6 6 0 01-1 8l-20 15a6 6 0 01-8-1L82 90a8 8 0 01-2-7z"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<circle cx="92" cy="76" r="4" className="fill-primary/60" />
			</g>
			<path
				d="M96 60l30-6a8 8 0 017 3l16 22a6 6 0 01-1 8l-20 15a6 6 0 01-8-1L104 86a8 8 0 01-2-7z"
				className="fill-primary/10 stroke-primary/40"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<circle cx="114" cy="72" r="4" className="fill-primary" />
			{/* add badge */}
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="44" cy="40" r="14" className="fill-primary" />
				<line
					x1="44"
					y1="34"
					x2="44"
					y2="46"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<line
					x1="38"
					y1="40"
					x2="50"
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

/** 404 — a tag card with a magnifier, for a missing category. */
export function CategoryNotFoundArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Category not found</title>
			{/* folder */}
			<path
				d="M28 52h34l10 12h76a8 8 0 018 8v46a8 8 0 01-8 8H28a8 8 0 01-8-8V60a8 8 0 018-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="40" y1="90" x2="90" y2="90" />
				<line x1="40" y1="106" x2="76" y2="106" strokeDasharray="4 6" />
			</g>
			{/* magnifier with question mark */}
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle
					cx="138"
					cy="88"
					r="26"
					className="fill-card stroke-primary/40"
					strokeWidth="3"
				/>
				<line
					x1="157"
					y1="107"
					x2="172"
					y2="122"
					className="stroke-primary/40"
					strokeWidth="5"
					strokeLinecap="round"
				/>
				<path
					d="M131 81a7 7 0 1112 5c-2.4 2-5 3.4-5 7"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
					fill="none"
				/>
				<circle cx="138" cy="100" r="2" className="fill-primary" />
			</g>
		</svg>
	);
}
