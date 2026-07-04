import { cn } from "#/lib/utils";

/** Theme-aware line-art for the team/roles/members states. Decorative — the caller supplies the label. */

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

/** Team members — two overlapping avatar cards. */
export function MembersArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Team members</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="46"
					y="30"
					width="80"
					height="94"
					rx="14"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<circle
					cx="86"
					cy="66"
					r="16"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
				<path
					d="M64 108c0-13 10-20 22-20s22 7 22 20"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
			</g>
			<g className="motion-safe:animate-[onboard-float_4.6s_ease-in-out_infinite] [animation-delay:0.4s]">
				<rect
					x="94"
					y="52"
					width="66"
					height="80"
					rx="14"
					className="fill-primary/10 stroke-primary/40"
					strokeWidth="2"
				/>
				<circle
					cx="127"
					cy="82"
					r="13"
					className="fill-card stroke-primary/50"
					strokeWidth="2"
				/>
				<path
					d="M108 118c0-11 8.5-17 19-17s19 6 19 17"
					className="fill-card stroke-primary/50"
					strokeWidth="2"
				/>
			</g>
		</svg>
	);
}

/** Team roles — a shield with a person, guarding access. */
export function RolesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No roles</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<path
					d="M100 24l40 14v28c0 26-17 43-40 50-23-7-40-24-40-50V38z"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<circle
					cx="100"
					cy="66"
					r="14"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
				<path
					d="M78 100c0-13 10-20 22-20s22 7 22 20"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="152" cy="40" r="14" className="fill-primary" />
				<line
					x1="152"
					y1="34"
					x2="152"
					y2="46"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<line
					x1="146"
					y1="40"
					x2="158"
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
