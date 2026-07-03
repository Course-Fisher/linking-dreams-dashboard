import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

function Backdrop({
	cx,
	cy,
	r,
	tone = "primary",
}: {
	cx: number;
	cy: number;
	r: number;
	tone?: "primary" | "amber";
}) {
	const fill = tone === "amber" ? "fill-amber-500/10" : "fill-primary/8";
	const stroke = tone === "amber" ? "stroke-amber-500/25" : "stroke-primary/20";
	return (
		<g>
			<circle cx={cx} cy={cy} r={r} className={fill} />
			<circle
				cx={cx}
				cy={cy}
				r={r}
				className={cn(
					stroke,
					"motion-safe:animate-[onboard-spin_18s_linear_infinite] origin-center",
				)}
				strokeWidth="1.5"
				strokeDasharray="3 9"
			/>
		</g>
	);
}

function Instructor({
	x = 0,
	y = 0,
	scale = 1,
}: {
	x?: number;
	y?: number;
	scale?: number;
}) {
	return (
		<g transform={`translate(${x} ${y}) scale(${scale})`}>
			<path
				d="M-20 40c0-13 9-22 20-22s20 9 20 22"
				className="fill-primary/90"
			/>
			<circle cx="0" cy="2" r="16" className="fill-primary" />
			<circle
				cx="0"
				cy="2"
				r="16"
				className="fill-none stroke-primary-foreground/20"
				strokeWidth="1.5"
			/>
		</g>
	);
}

export function ProfileHeroArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 220 170"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-44", className)}
		>
			<title>Set up your instructor profile</title>
			<Backdrop cx={110} cy={90} r={70} />

			<g className="motion-safe:animate-[onboard-float_4.2s_ease-in-out_infinite]">
				<Instructor x={100} y={78} scale={1.35} />

				<g transform="translate(48 46)">
					<rect
						x="0"
						y="8"
						width="34"
						height="26"
						rx="6"
						className="fill-card stroke-muted-foreground/25"
						strokeWidth="2"
					/>
					<rect
						x="10"
						y="2"
						width="14"
						height="8"
						rx="2.5"
						className="fill-card stroke-muted-foreground/25"
						strokeWidth="2"
					/>
					<circle
						cx="17"
						cy="22"
						r="8"
						className="fill-primary/10 stroke-primary"
						strokeWidth="2.4"
					/>
					<circle cx="17" cy="22" r="3" className="fill-primary" />
				</g>
			</g>

			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:3s]">
				<rect
					x="152"
					y="96"
					width="30"
					height="44"
					rx="8"
					className="fill-emerald-500"
				/>
				<rect
					x="157"
					y="103"
					width="20"
					height="27"
					rx="2"
					className="fill-white/25"
				/>
				<circle cx="167" cy="134" r="2" className="fill-white/70" />
			</g>

			<g className="fill-primary">
				<path
					d="M40 118l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
					className="motion-safe:animate-[onboard-rise_2.6s_ease-in-out_infinite]"
				/>
				<path
					d="M182 58l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"
					className="motion-safe:animate-[onboard-rise_3.2s_ease-in-out_infinite] [animation-delay:0.6s]"
				/>
			</g>
		</svg>
	);
}

export function ReviewPendingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 220 180"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-48", className)}
		>
			<title>Application under review</title>
			<Backdrop cx={110} cy={92} r={72} tone="amber" />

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

			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.8s]">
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

			<g className="fill-primary">
				<path
					d="M40 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
					className="motion-safe:animate-[onboard-rise_2.4s_ease-in-out_infinite]"
				/>
				<path
					d="M176 60l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"
					className="motion-safe:animate-[onboard-rise_3s_ease-in-out_infinite] [animation-delay:0.8s]"
				/>
			</g>
		</svg>
	);
}

export function OnboardingSidebarArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 240 150"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-full text-primary-foreground", className)}
		>
			<title>Teaching journey</title>
			<path
				d="M12 122C56 122 58 66 104 66S150 108 210 96"
				className="stroke-current opacity-20 motion-safe:animate-[onboard-spin_0s]"
				strokeWidth="2"
				strokeDasharray="2 8"
				strokeLinecap="round"
				fill="none"
			/>

			<g
				transform="translate(12 100)"
				className="motion-safe:animate-[onboard-float_5s_ease-in-out_infinite]"
			>
				<path
					d="M-10 22c0-7 4.5-12 10-12s10 5 10 12"
					className="fill-current opacity-90"
				/>
				<circle cx="0" cy="2" r="8" className="fill-current opacity-90" />
			</g>

			<g
				transform="translate(104 66)"
				className="motion-safe:animate-[onboard-float_4.4s_ease-in-out_infinite] [animation-delay:0.4s]"
			>
				<path
					d="M-11-6h9a4 4 0 014 4 4 4 0 014-4h9v14h-9a4 4 0 00-4 4 4 4 0 00-4-4h-9z"
					className="fill-current opacity-55"
				/>
			</g>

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

			<circle cx="12" cy="122" r="4" className="fill-current opacity-30" />
			<circle cx="104" cy="66" r="4" className="fill-current opacity-40" />

			<circle
				cx="60"
				cy="34"
				r="3"
				className="fill-current opacity-40 motion-safe:animate-[onboard-rise_2.6s_ease-in-out_infinite]"
			/>
			<circle
				cx="150"
				cy="40"
				r="2.2"
				className="fill-current opacity-30 motion-safe:animate-[onboard-rise_3.2s_ease-in-out_infinite] [animation-delay:1s]"
			/>
		</svg>
	);
}

export function DocumentsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-36 text-primary", className)}
		>
			<title>No documents uploaded</title>
			<path
				d="M40 54h34l10 12h76a8 8 0 018 8v42a8 8 0 01-8 8H40a8 8 0 01-8-8V62a8 8 0 018-8z"
				className="fill-muted/50 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g className="motion-safe:animate-[onboard-float_3.6s_ease-in-out_infinite]">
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
			</g>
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
			<path
				d="M46 44l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"
				className="fill-primary motion-safe:animate-[onboard-rise_2.8s_ease-in-out_infinite]"
			/>
		</svg>
	);
}

export function ApplicationRejectedArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 220 180"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-48", className)}
		>
			<title>Application needs changes</title>
			<Backdrop cx={110} cy={92} r={72} tone="amber" />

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

			<g
				className="motion-safe:animate-[onboard-sway_2.4s_ease-in-out_infinite]"
				style={{ transformOrigin: "53px 133px" }}
			>
				<path
					d="M56 118l24-24 12 12-24 24-15 3z"
					className="fill-primary/15 stroke-primary"
					strokeWidth="2.4"
					strokeLinejoin="round"
				/>
				<path d="M80 94l12 12" className="stroke-primary" strokeWidth="2.4" />
				<path d="M53 133l4-10 6 6z" className="fill-primary" />
			</g>

			<g className="fill-primary">
				<path
					d="M176 60l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"
					className="motion-safe:animate-[onboard-rise_2.6s_ease-in-out_infinite]"
				/>
				<path
					d="M44 62l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z"
					className="motion-safe:animate-[onboard-rise_3.1s_ease-in-out_infinite] [animation-delay:0.7s]"
				/>
			</g>
		</svg>
	);
}

export function DocumentUploadArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 120 110"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-24 text-primary", className)}
		>
			<title>Upload a document</title>
			<path
				d="M22 74h18l6 8h28l6-8h18v20a8 8 0 01-8 8H30a8 8 0 01-8-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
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
				<rect
					x="42"
					y="16"
					width="36"
					height="3"
					rx="1.5"
					className="fill-primary/70 motion-safe:animate-[doc-scan_2.4s_ease-in-out_infinite]"
				/>
			</g>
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
