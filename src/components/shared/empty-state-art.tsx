import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

/**
 * Generic, domain-agnostic line-art for loading / error / empty states that are
 * consumed by shared infrastructure (ListCard, charts) or reused across
 * roles — i.e. art that has no single feature owner. Feature-specific art lives
 * with its feature (see `course-illustrations`, `onboarding-illustrations`,
 * `category-illustrations`, `banner-illustrations`, `notification-illustrations`).
 *
 * Language shared with the feature sets: structure drawn with `muted-foreground`,
 * accents with `primary`, decorative motion gated by `motion-safe`. The one
 * exception is `FeatureLoadingArt`'s spin/pulse — a progress indicator, not
 * decoration, so it stays visible under `prefers-reduced-motion` too. All SVGs
 * are decorative (`aria-hidden`) — the caller supplies the accessible label.
 */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function LoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading</title>
			<rect
				x="30"
				y="24"
				width="140"
				height="102"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line
					x1="50"
					y1="52"
					x2="130"
					y2="52"
					className="motion-safe:animate-pulse [animation-duration:1.6s]"
				/>
				<line
					x1="50"
					y1="72"
					x2="150"
					y2="72"
					className="motion-safe:animate-pulse [animation-delay:0.2s] [animation-duration:1.6s]"
				/>
				<line
					x1="50"
					y1="92"
					x2="110"
					y2="92"
					className="motion-safe:animate-pulse [animation-delay:0.4s] [animation-duration:1.6s]"
				/>
			</g>
			{/* spinning loader ring */}
			<g className="origin-[150px_112px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="150"
					cy="112"
					r="14"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M150 98a14 14 0 0114 14"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function ErrorArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Something went wrong</title>
			{/* broken card */}
			<path
				d="M30 36a12 12 0 0112-12h52l-8 40 16 12-10 50H42a12 12 0 01-12-12z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M102 24h56a12 12 0 0112 12v78a12 12 0 01-12 12h-64l10-50-16-12z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="48" y1="52" x2="72" y2="52" />
				<line x1="48" y1="72" x2="64" y2="72" />
				<line x1="118" y1="52" x2="152" y2="52" />
				<line x1="122" y1="72" x2="152" y2="72" />
			</g>
			{/* warning badge */}
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="100" cy="106" r="18" className="fill-primary" />
				<line
					x1="100"
					y1="97"
					x2="100"
					y2="109"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="3"
					strokeLinecap="round"
				/>
				<circle cx="100" cy="115" r="1.8" className="fill-primary-foreground" />
			</g>
		</svg>
	);
}

export function ProgressEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No learner progress</title>
			<circle
				cx="80"
				cy="66"
				r="16"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<path
				d="M56 110c0-14 11-22 24-22s24 8 24 22"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g strokeLinecap="round">
				<rect
					x="112"
					y="52"
					width="56"
					height="8"
					rx="4"
					className="fill-muted/30"
				/>
				<rect
					x="112"
					y="52"
					width="34"
					height="8"
					rx="4"
					className="fill-primary motion-safe:animate-pulse [animation-duration:2.2s]"
				/>
				<rect
					x="112"
					y="70"
					width="56"
					height="8"
					rx="4"
					className="fill-muted/30"
				/>
				<rect
					x="112"
					y="70"
					width="20"
					height="8"
					rx="4"
					className="fill-primary/60"
				/>
			</g>
		</svg>
	);
}

/** Student directory — an ID card with an avatar. */
export function StudentsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No students</title>
			{/* id card */}
			<rect x="34" y="34" width="132" height="86" rx="12" className="fill-muted/40 stroke-muted-foreground/25" strokeWidth="2" />
			<rect x="34" y="34" width="132" height="22" rx="12" className="fill-primary/10" />
			{/* avatar */}
			<circle cx="70" cy="86" r="15" className="fill-card stroke-muted-foreground/30" strokeWidth="2" />
			<circle cx="70" cy="82" r="6" className="fill-muted-foreground/40" />
			<path d="M58 100c0-7 5-11 12-11s12 4 12 11" className="fill-muted-foreground/30" />
			{/* detail lines */}
			<g className="stroke-muted-foreground/35" strokeWidth="3" strokeLinecap="round">
				<line x1="100" y1="78" x2="150" y2="78" />
				<line x1="100" y1="92" x2="136" y2="92" />
			</g>
			{/* second learner peeking */}
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.8s]">
				<circle cx="150" cy="44" r="16" className="fill-primary" />
				<circle cx="150" cy="40" r="5" className="fill-primary-foreground" />
				<path d="M140 54c0-6 5-9 10-9s10 3 10 9" className="fill-primary-foreground/90" />
			</g>
		</svg>
	);
}

/** Roster loading — same ID-card body as `StudentsEmptyArt`, but the detail
 * lines pulse and the second-learner badge spins instead of peeking, so
 * loading a class roster reads distinctly from "no students enrolled." */
export function RosterLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading roster</title>
			<rect x="34" y="34" width="132" height="86" rx="12" className="fill-muted/40 stroke-muted-foreground/25" strokeWidth="2" />
			<rect x="34" y="34" width="132" height="22" rx="12" className="fill-primary/10" />
			<circle cx="70" cy="86" r="15" className="fill-card stroke-muted-foreground/30" strokeWidth="2" />
			<circle cx="70" cy="82" r="6" className="fill-muted-foreground/40" />
			<path d="M58 100c0-7 5-11 12-11s12 4 12 11" className="fill-muted-foreground/30" />
			<g className="stroke-muted-foreground/35" strokeWidth="3" strokeLinecap="round">
				<line x1="100" y1="78" x2="150" y2="78" className="motion-safe:animate-pulse [animation-duration:1.6s]" />
				<line x1="100" y1="92" x2="136" y2="92" className="motion-safe:animate-pulse [animation-delay:0.2s] [animation-duration:1.6s]" />
			</g>
			<g className="origin-[150px_44px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle cx="150" cy="44" r="16" className="stroke-muted-foreground/20" strokeWidth="3" />
				<path d="M150 28a16 16 0 0116 16" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
			</g>
		</svg>
	);
}

/** 404 — a compass pointing nowhere in particular. */
export function NotFoundArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Page not found</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<circle
					cx="100"
					cy="72"
					r="46"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<circle
					cx="100"
					cy="72"
					r="34"
					className="stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<g className="origin-[100px_72px] motion-safe:animate-spin [animation-duration:6s]">
					<path
						d="M100 72l-16 22 8-30 8-22 8 22-8 8z"
						className="fill-primary stroke-primary"
						strokeWidth="2"
						strokeLinejoin="round"
					/>
				</g>
				<circle cx="100" cy="72" r="4" className="fill-card stroke-primary" strokeWidth="2" />
			</g>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="24" y1="128" x2="44" y2="128" />
				<line x1="156" y1="128" x2="176" y2="128" />
			</g>
		</svg>
	);
}

type FeatureArtProps = ArtProps & { glyph: ReactNode; label: string };

/**
 * Feature loading art — a spinning ring around a pulsing, hand-drawn glyph.
 * One shared motif (ring + pulse), a different glyph per feature, so each
 * section's loading state reads as "that feature" rather than a plain spinner.
 */
export function FeatureLoadingArt({ glyph, label, className }: FeatureArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>{label}</title>
			<circle
				cx="100"
				cy="75"
				r="40"
				className="fill-muted/30 stroke-muted-foreground/20"
				strokeWidth="2"
			/>
			<g className="origin-[100px_75px] animate-spin [animation-duration:1.6s]">
				<circle
					cx="100"
					cy="75"
					r="40"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
					strokeDasharray="40 300"
				/>
			</g>
			<g
				className="text-primary animate-pulse [animation-duration:1.8s]"
				transform="translate(100 75) scale(1.6)"
			>
				{glyph}
			</g>
		</svg>
	);
}

/**
 * Feature error art — the same broken-card motif as `ErrorArt`, but the
 * warning badge carries the feature's own glyph instead of a plain "!".
 */
export function FeatureErrorArt({ glyph, label, className }: FeatureArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>{label}</title>
			<path
				d="M30 36a12 12 0 0112-12h52l-8 40 16 12-10 50H42a12 12 0 01-12-12z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M102 24h56a12 12 0 0112 12v78a12 12 0 01-12 12h-64l10-50-16-12z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="48" y1="52" x2="72" y2="52" />
				<line x1="48" y1="72" x2="64" y2="72" />
				<line x1="118" y1="52" x2="152" y2="52" />
				<line x1="122" y1="72" x2="152" y2="72" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="100" cy="106" r="18" className="fill-primary" />
				<g
					className="text-primary-foreground"
					transform="translate(100 106) scale(0.8)"
				>
					{glyph}
				</g>
			</g>
		</svg>
	);
}

/**
 * Hand-drawn 24-unit glyphs for `FeatureLoadingArt` / `FeatureErrorArt`.
 * Each is centered on (0,0) so it drops into either motif's transform as-is.
 * Stroke/fill use `currentColor`, inheriting the wrapper's text color.
 */
/**
 * Small ring+icon glyphs, reserved for layout-level states only (session
 * verification in the route shells). Feature pages use full illustrations
 * (see the various `*EmptyArt`/`*LoadingArt` components) instead — a tiny
 * glyph reads as a placeholder, not "this feature."
 */
export const featureGlyphs = {
	/** Session — a shield with a checkmark, for auth/session verification. */
	session: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<path
				d="M0 -8l8 3v5c0 4.5-3.4 7.6-8 9-4.6-1.4-8-4.5-8-9v-5z"
				fill="currentColor"
				fillOpacity="0.1"
			/>
			<path d="M-3.5 0.5l2.5 2.5 5-5.5" strokeLinecap="round" />
		</g>
	),
} as const;

/** Dashboard — a bar chart building itself up, bar by bar. Shared by the
 * admin and instructor dashboards (same "dashboard" domain, different roles). */
export function DashboardLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading dashboard</title>
			<g
				className="stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinecap="round"
			>
				<line x1="40" y1="26" x2="40" y2="120" />
				<line x1="40" y1="120" x2="168" y2="120" />
			</g>
			<g strokeLinecap="round">
				<rect
					x="56"
					y="88"
					width="20"
					height="32"
					rx="4"
					className="fill-primary/20 motion-safe:animate-pulse [animation-duration:1.6s]"
				/>
				<rect
					x="88"
					y="66"
					width="20"
					height="54"
					rx="4"
					className="fill-primary/35 motion-safe:animate-pulse [animation-delay:0.2s] [animation-duration:1.6s]"
				/>
				<rect
					x="120"
					y="44"
					width="20"
					height="76"
					rx="4"
					className="fill-primary/50 motion-safe:animate-pulse [animation-delay:0.4s] [animation-duration:1.6s]"
				/>
			</g>
			<g className="origin-[150px_34px] motion-safe:animate-spin [animation-duration:1.4s]">
				<circle
					cx="150"
					cy="34"
					r="14"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M150 20a14 14 0 0114 14"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

/** Generic image placeholder — for any image slot (thumbnail, cover, etc.)
 * that has no image set. Domain-agnostic, unlike feature-specific art. */
export function ImagePlaceholderArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-16 text-muted-foreground", className)}
		>
			<title>No image</title>
			<rect
				x="10"
				y="10"
				width="180"
				height="130"
				rx="14"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<circle cx="60" cy="56" r="14" className="fill-muted-foreground/25" />
			<path
				d="M20 118l46-42 34 30 26-24 54 48"
				className="stroke-muted-foreground/25"
				strokeWidth="2"
				fill="none"
				strokeLinejoin="round"
				strokeLinecap="round"
			/>
		</svg>
	);
}

/** Generic fallback empty — an open, tidy tray. */
export function GenericEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Nothing here yet</title>
			{/* tray */}
			<path
				d="M40 66h32l8 16h40l8-16h32v44a10 10 0 01-10 10H50a10 10 0 01-10-10z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path d="M40 66l14-32h92l14 32" className="stroke-muted-foreground/25" strokeWidth="2" fill="none" strokeLinejoin="round" />
			{/* floating spark */}
			<g className="fill-primary motion-safe:animate-pulse [animation-duration:2.4s]">
				<path d="M100 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
			</g>
			<g className="fill-primary/40 motion-safe:animate-pulse [animation-delay:0.4s] [animation-duration:2.4s]">
				<circle cx="66" cy="40" r="3" />
				<circle cx="140" cy="46" r="2.5" />
			</g>
		</svg>
	);
}
