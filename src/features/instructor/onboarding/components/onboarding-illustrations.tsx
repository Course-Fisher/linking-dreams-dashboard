import { cn } from "#/lib/utils";

/**
 * Rich, theme-aware illustrations for the instructor onboarding flow.
 * Decorative only (aria-hidden) — callers supply the accessible copy.
 * Motion is applied via `motion-safe` so it is disabled under
 * prefers-reduced-motion.
 */

type ArtProps = { className?: string };

/**
 * Hero illustration for the "application under review" screen — a document
 * being inspected by a magnifier, with a floating clock badge.
 */
export function ReviewPendingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 220 180"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-48", className)}
		>
			<title>Application under review</title>
			{/* soft backdrop */}
			<circle cx="110" cy="92" r="72" className="fill-amber-500/10" />
			<circle
				cx="110"
				cy="92"
				r="72"
				className="stroke-amber-500/20"
				strokeWidth="1.5"
				strokeDasharray="4 6"
			/>

			{/* document */}
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="66"
					y="46"
					width="78"
					height="98"
					rx="10"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<g
					className="stroke-muted-foreground/30"
					strokeWidth="4"
					strokeLinecap="round"
				>
					<line x1="80" y1="66" x2="130" y2="66" />
					<line x1="80" y1="80" x2="130" y2="80" />
					<line x1="80" y1="94" x2="112" y2="94" />
				</g>
				{/* verified check chip */}
				<circle cx="128" cy="118" r="12" className="fill-emerald-500" />
				<path
					d="M123 118l3.5 3.5 6-6.5"
					className="stroke-white"
					strokeWidth="2.4"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>

			{/* magnifier */}
			<g className="motion-safe:animate-[onboard-search_5s_ease-in-out_infinite] origin-center">
				<circle
					cx="150"
					cy="112"
					r="20"
					className="fill-primary/5 stroke-primary"
					strokeWidth="4"
				/>
				<line
					x1="164"
					y1="126"
					x2="178"
					y2="140"
					className="stroke-primary"
					strokeWidth="6"
					strokeLinecap="round"
				/>
			</g>

			{/* floating clock badge */}
			<g className="motion-safe:animate-bounce [animation-duration:2.8s]">
				<circle cx="70" cy="40" r="16" className="fill-amber-500" />
				<circle
					cx="70"
					cy="40"
					r="16"
					className="fill-none stroke-amber-300/60"
					strokeWidth="2"
				/>
				<path
					d="M70 32v8l5 4"
					className="stroke-white"
					strokeWidth="2.4"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>

			{/* sparkles */}
			<g className="fill-primary motion-safe:animate-pulse [animation-duration:2.2s]">
				<path d="M40 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
				<path d="M176 60l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
			</g>
		</svg>
	);
}

/**
 * Abstract decorative graphic for the branded (primary) sidebar. Uses
 * translucent `primary-foreground` tones so it sits quietly behind content.
 */
export function OnboardingSidebarArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 240 150"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-full text-primary-foreground", className)}
		>
			<title>Teaching journey</title>
			{/* dashed journey path */}
			<path
				d="M12 120C60 120 60 60 108 60S156 108 210 96"
				className="stroke-current opacity-20"
				strokeWidth="2"
				strokeDasharray="2 8"
				strokeLinecap="round"
				fill="none"
			/>
			{/* nodes */}
			<circle cx="12" cy="120" r="5" className="fill-current opacity-30" />
			<circle cx="108" cy="60" r="5" className="fill-current opacity-40" />
			{/* graduation cap at the destination */}
			<g className="motion-safe:animate-[onboard-float_5s_ease-in-out_infinite]">
				<path
					d="M210 78l26 10-26 10-26-10z"
					className="fill-current opacity-90"
				/>
				<path
					d="M210 98v14"
					className="stroke-current opacity-70"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<path
					d="M196 92v12c0 4 6 8 14 8s14-4 14-8V92"
					className="stroke-current opacity-60"
					strokeWidth="2.5"
					fill="none"
				/>
				<circle cx="236" cy="88" r="2.5" className="fill-current opacity-80" />
			</g>
			{/* floating spark */}
			<circle
				cx="60"
				cy="40"
				r="3"
				className="fill-current opacity-40 motion-safe:animate-pulse [animation-duration:2.6s]"
			/>
		</svg>
	);
}

/**
 * Empty-state illustration for the documents upload step.
 */
export function DocumentsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-36 text-primary", className)}
		>
			<title>No documents uploaded</title>
			{/* folder */}
			<path
				d="M40 54h34l10 12h76a8 8 0 018 8v42a8 8 0 01-8 8H40a8 8 0 01-8-8V62a8 8 0 018-8z"
				className="fill-muted/50 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			{/* page peeking out */}
			<rect
				x="70"
				y="44"
				width="60"
				height="52"
				rx="6"
				className="fill-card stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="82" y1="60" x2="118" y2="60" />
				<line x1="82" y1="72" x2="108" y2="72" />
			</g>
			{/* upload arrow badge */}
			<g className="motion-safe:animate-[onboard-float_2.6s_ease-in-out_infinite]">
				<circle cx="150" cy="52" r="16" className="fill-primary" />
				<path
					d="M150 60V46m0 0l-6 6m6-6l6 6"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.4"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}

/**
 * Hero illustration for the "application needs changes" (rejected) screen — a
 * document being revised, with a resubmit / refresh loop and an encouraging
 * pencil. Uses an `amber` attention accent so it reads as "needs work", not a
 * dead-end, keeping the flow forward-looking.
 */
export function ApplicationRejectedArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 220 180"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-48", className)}
		>
			<title>Application needs changes</title>
			{/* soft backdrop */}
			<circle cx="110" cy="92" r="72" className="fill-amber-500/10" />
			<circle
				cx="110"
				cy="92"
				r="72"
				className="stroke-amber-500/20"
				strokeWidth="1.5"
				strokeDasharray="4 6"
			/>

			{/* document being revised */}
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="70"
					y="46"
					width="80"
					height="98"
					rx="10"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<g
					className="stroke-muted-foreground/30"
					strokeWidth="4"
					strokeLinecap="round"
				>
					<line x1="84" y1="66" x2="136" y2="66" />
					<line x1="84" y1="80" x2="136" y2="80" />
				</g>
				{/* flagged line to fix */}
				<line
					x1="84"
					y1="94"
					x2="120"
					y2="94"
					className="stroke-amber-500/70"
					strokeWidth="4"
					strokeLinecap="round"
					strokeDasharray="5 6"
				/>
				{/* attention chip */}
				<circle cx="134" cy="120" r="12" className="fill-amber-500" />
				<line
					x1="134"
					y1="114"
					x2="134"
					y2="121"
					className="stroke-white"
					strokeWidth="2.4"
					strokeLinecap="round"
				/>
				<circle cx="134" cy="126" r="1.6" className="fill-white" />
			</g>

			{/* resubmit / refresh loop */}
			<g className="motion-safe:animate-[onboard-float_5s_ease-in-out_infinite] origin-center">
				<path
					d="M150 108a20 20 0 10-6 14"
					className="stroke-primary"
					strokeWidth="4"
					strokeLinecap="round"
					fill="none"
				/>
				<path
					d="M150 94v14h-14"
					className="stroke-primary"
					strokeWidth="4"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>

			{/* pencil — ready to edit */}
			<g className="motion-safe:animate-bounce [animation-duration:2.8s]">
				<path
					d="M56 118l24-24 12 12-24 24-15 3z"
					className="fill-primary/15 stroke-primary"
					strokeWidth="2.4"
					strokeLinejoin="round"
				/>
				<path d="M80 94l12 12" className="stroke-primary" strokeWidth="2.4" />
				<path d="M53 133l4-10 6 6z" className="fill-primary" />
			</g>

			{/* sparkles */}
			<g className="fill-primary motion-safe:animate-pulse [animation-duration:2.2s]">
				<path d="M176 60l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
				<path d="M44 62l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" />
			</g>
		</svg>
	);
}

/**
 * Compact, animated illustration for the document dropzone / uploader. A page
 * lifts on an animated upload arrow while a verification "scan" line sweeps it —
 * conveying "drop a file → we verify it". Decorative (`aria-hidden`).
 */
export function DocumentUploadArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 120 110"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-24 text-primary", className)}
		>
			<title>Upload a document</title>
			{/* tray / base */}
			<path
				d="M22 74h18l6 8h28l6-8h18v20a8 8 0 01-8 8H30a8 8 0 01-8-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			{/* document lifting */}
			<g className="motion-safe:animate-[onboard-float_3.2s_ease-in-out_infinite]">
				<rect
					x="42"
					y="14"
					width="36"
					height="48"
					rx="6"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<g
					className="stroke-muted-foreground/30"
					strokeWidth="2.5"
					strokeLinecap="round"
				>
					<line x1="50" y1="26" x2="70" y2="26" />
					<line x1="50" y1="34" x2="70" y2="34" />
					<line x1="50" y1="42" x2="64" y2="42" />
				</g>
				{/* scanning verification line */}
				<rect
					x="42"
					y="16"
					width="36"
					height="3"
					rx="1.5"
					className="fill-primary/70 motion-safe:animate-[doc-scan_2.4s_ease-in-out_infinite]"
				/>
			</g>
			{/* upload arrow badge */}
			<g className="motion-safe:animate-[upload-arrow_2s_ease-in-out_infinite]">
				<circle cx="92" cy="34" r="13" className="fill-primary" />
				<path
					d="M92 41V27m0 0l-5 5m5-5l5 5"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.2"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}
