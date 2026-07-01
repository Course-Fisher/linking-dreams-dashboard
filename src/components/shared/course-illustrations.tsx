import { cn } from "#/lib/utils";

/**
 * Lightweight, theme-aware line-art illustrations for empty states in the
 * course builder. Structure is drawn with `muted-foreground`, accents with
 * `primary`, and gentle motion is applied only when the user allows it
 * (`motion-safe`). All SVGs are decorative — callers provide the label.
 */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function CurriculumEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Empty curriculum</title>
			{/* board */}
			<rect
				x="24"
				y="18"
				width="152"
				height="114"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			{/* section rows */}
			<g className="stroke-muted-foreground/40" strokeWidth="2.5" strokeLinecap="round">
				<line x1="44" y1="44" x2="56" y2="44" />
				<line x1="44" y1="72" x2="56" y2="72" />
			</g>
			<rect x="40" y="36" width="120" height="16" rx="5" className="fill-card stroke-muted-foreground/25" strokeWidth="1.5" />
			<rect x="40" y="64" width="120" height="16" rx="5" className="fill-card stroke-muted-foreground/25" strokeWidth="1.5" />
			<line x1="70" y1="44" x2="140" y2="44" className="stroke-muted-foreground/30" strokeWidth="3" strokeLinecap="round" />
			<line x1="70" y1="72" x2="128" y2="72" className="stroke-muted-foreground/30" strokeWidth="3" strokeLinecap="round" />
			{/* add slot */}
			<rect
				x="40"
				y="92"
				width="120"
				height="18"
				rx="6"
				className="fill-primary/5 stroke-primary/40"
				strokeWidth="2"
				strokeDasharray="5 5"
			/>
			{/* floating add badge */}
			<g className="motion-safe:animate-bounce [animation-duration:2.6s]">
				<circle cx="152" cy="30" r="15" className="fill-primary" />
				<line x1="152" y1="24" x2="152" y2="36" stroke="currentColor" className="text-primary-foreground" strokeWidth="2.5" strokeLinecap="round" />
				<line x1="146" y1="30" x2="158" y2="30" stroke="currentColor" className="text-primary-foreground" strokeWidth="2.5" strokeLinecap="round" />
			</g>
		</svg>
	);
}

export function LessonsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No lessons</title>
			<rect
				x="30"
				y="30"
				width="140"
				height="90"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect x="30" y="30" width="140" height="26" rx="12" className="fill-primary/10" />
			<circle cx="46" cy="43" r="3" className="fill-primary/50" />
			<circle cx="58" cy="43" r="3" className="fill-primary/30" />
			{/* play button */}
			<circle cx="100" cy="86" r="22" className="fill-card stroke-primary/40" strokeWidth="2" />
			<path
				d="M94 77l16 9-16 9z"
				className="fill-primary motion-safe:animate-pulse [animation-duration:2s]"
			/>
		</svg>
	);
}

export function ResourcesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No resources</title>
			{/* document */}
			<path
				d="M62 26h44l24 24v66a8 8 0 01-8 8H62a8 8 0 01-8-8V34a8 8 0 018-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<path d="M106 26v24h24" className="stroke-muted-foreground/25" strokeWidth="2" fill="none" />
			<g className="stroke-muted-foreground/30" strokeWidth="3" strokeLinecap="round">
				<line x1="70" y1="70" x2="118" y2="70" />
				<line x1="70" y1="84" x2="118" y2="84" />
				<line x1="70" y1="98" x2="100" y2="98" />
			</g>
			{/* link badge */}
			<g className="motion-safe:animate-pulse [animation-duration:2.4s]">
				<circle cx="132" cy="104" r="18" className="fill-primary" />
				<path
					d="M126 104a4 4 0 014-4h3M138 104a4 4 0 01-4 4h-3M129 104h6"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.2"
					strokeLinecap="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}
