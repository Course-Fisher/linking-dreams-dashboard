import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

/**
 * Generic, domain-agnostic line-art for loading / error / empty states that are
 * consumed by shared infrastructure (AsyncListContent, charts) or reused across
 * roles — i.e. art that has no single feature owner. Feature-specific art lives
 * with its feature (see `course-illustrations`, `onboarding-illustrations`,
 * `category-illustrations`, `banner-illustrations`, `notification-illustrations`).
 *
 * Language shared with the feature sets: structure drawn with `muted-foreground`,
 * accents with `primary`, gentle motion only under `motion-safe`. All SVGs are
 * decorative (`aria-hidden`) — the caller supplies the accessible label.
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
			<g className="motion-safe:animate-bounce [animation-duration:2.6s]">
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
			<g className="motion-safe:animate-bounce [animation-duration:2.8s]">
				<circle cx="150" cy="44" r="16" className="fill-primary" />
				<circle cx="150" cy="40" r="5" className="fill-primary-foreground" />
				<path d="M140 54c0-6 5-9 10-9s10 3 10 9" className="fill-primary-foreground/90" />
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
			<g className="origin-[100px_75px] motion-safe:animate-spin [animation-duration:1.6s]">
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
				className="text-primary motion-safe:animate-pulse [animation-duration:1.8s]"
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
			<g className="motion-safe:animate-bounce [animation-duration:2.6s]">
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
export const featureGlyphs = {
	/** Courses — an open book. */
	course: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<path d="M0 -7v14c-2.2-1.4-5-2-8-2v-14c3 0 5.8.6 8 2z" fill="currentColor" fillOpacity="0.12" />
			<path d="M0 -7v14c2.2-1.4 5-2 8-2v-14c-3 0-5.8.6-8 2z" fill="currentColor" fillOpacity="0.12" />
			<line x1="-6" y1="-3.5" x2="-2.5" y2="-3.2" strokeLinecap="round" />
			<line x1="-6" y1="0.5" x2="-2.5" y2="0.8" strokeLinecap="round" />
			<line x1="2.5" y1="-3.2" x2="6" y2="-3.5" strokeLinecap="round" />
			<line x1="2.5" y1="0.8" x2="6" y2="0.5" strokeLinecap="round" />
		</g>
	),
	/** Students — an ID badge with an avatar. */
	student: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<rect x="-9" y="-8" width="18" height="16" rx="2" fill="currentColor" fillOpacity="0.1" />
			<circle cx="0" cy="-2.5" r="3" />
			<path d="M-5 6c0-3.3 2.2-5 5-5s5 1.7 5 5" strokeLinecap="round" />
		</g>
	),
	/** Coupons — a perforated discount ticket. */
	coupon: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<rect x="-10" y="-6.5" width="20" height="13" rx="2.5" fill="currentColor" fillOpacity="0.1" />
			<line x1="0" y1="-6.5" x2="0" y2="6.5" strokeDasharray="1.6 2" strokeLinecap="round" />
			<circle cx="-4.5" cy="-2" r="1.3" fill="currentColor" stroke="none" />
			<circle cx="4.5" cy="2" r="1.3" fill="currentColor" stroke="none" />
			<line x1="-5.5" y1="3" x2="5.5" y2="-3" strokeLinecap="round" />
		</g>
	),
	/** Finance — a wallet with a clasp. */
	finance: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<rect x="-10" y="-6" width="20" height="13" rx="2.5" fill="currentColor" fillOpacity="0.1" />
			<path d="M-10 -6h13a3 3 0 013 3v0" />
			<circle cx="5.5" cy="0.5" r="1.8" fill="currentColor" stroke="none" />
		</g>
	),
	/** Enrollments — two learners. */
	enrollment: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<circle cx="-4" cy="-3.5" r="3.6" fill="currentColor" fillOpacity="0.1" />
			<path d="M-9 6c0-3.3 2.2-5.2 5-5.2s5 1.9 5 5.2" strokeLinecap="round" />
			<circle cx="5.5" cy="-2" r="3" fill="currentColor" fillOpacity="0.1" />
			<path d="M1.5 6c0-2.8 1.8-4.4 4-4.4s4 1.6 4 4.4" strokeLinecap="round" />
		</g>
	),
	/** Refunds — money looping back. */
	refund: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
			<circle cx="0" cy="0" r="6" fill="currentColor" fillOpacity="0.1" />
			<path d="M-1.6 -3v6M1.6 -2c0-1-1-1.6-2.2-1.6s-2.4.7-2.4 1.8c0 2.4 4.6 1 4.6 3.3 0 1.1-1.2 1.8-2.4 1.8S-2 4.6-2 3.5" />
			<path d="M9 -6a9 9 0 010 12" strokeDasharray="1.8 2.4" />
			<path d="M9.5 -9l1 3.6-3.6-.6z" fill="currentColor" stroke="none" />
		</g>
	),
	/** Instructors — a briefcase. */
	instructor: (
		<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
			<rect x="-4" y="-8" width="8" height="4" rx="1.2" />
			<rect x="-9" y="-4" width="18" height="12" rx="2" fill="currentColor" fillOpacity="0.1" />
			<line x1="-9" y1="1" x2="9" y2="1" />
			<line x1="-1.4" y1="1" x2="1.4" y2="1" strokeWidth="2.4" />
		</g>
	),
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
