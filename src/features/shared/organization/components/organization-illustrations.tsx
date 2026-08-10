import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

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

export function RoleIdentityArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Name the role</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="42"
					y="46"
					width="116"
					height="58"
					rx="14"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<circle
					cx="66"
					cy="75"
					r="10"
					className="fill-card stroke-muted-foreground/30"
					strokeWidth="2"
				/>
				<line
					x1="88"
					y1="66"
					x2="140"
					y2="66"
					className="stroke-muted-foreground/25"
					strokeWidth="3"
					strokeLinecap="round"
				/>
				<line
					x1="88"
					y1="82"
					x2="122"
					y2="82"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
			<g className="motion-safe:animate-[onboard-float_4.6s_ease-in-out_infinite] [animation-delay:0.4s]">
				<rect
					x="118"
					y="94"
					width="40"
					height="40"
					rx="10"
					className="fill-primary/10 stroke-primary/40"
					strokeWidth="2"
				/>
				<path
					d="M132 121l4-11 11-11 6 6-11 11-11 4z"
					className="fill-card stroke-primary/50"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
			</g>
		</svg>
	);
}

export function RoleScopeArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Choose course access</title>
			<g className="motion-safe:animate-[onboard-float_4.6s_ease-in-out_infinite] [animation-delay:0.4s]">
				<rect
					x="30"
					y="42"
					width="60"
					height="50"
					rx="10"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<rect
					x="38"
					y="50"
					width="44"
					height="18"
					rx="4"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="1.5"
				/>
				<line
					x1="38"
					y1="76"
					x2="72"
					y2="76"
					className="stroke-muted-foreground/25"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="88"
					y="30"
					width="72"
					height="60"
					rx="12"
					className="fill-primary/10 stroke-primary/40"
					strokeWidth="2"
				/>
				<rect
					x="98"
					y="40"
					width="52"
					height="22"
					rx="5"
					className="fill-card stroke-primary/40"
					strokeWidth="1.5"
				/>
				<line
					x1="98"
					y1="72"
					x2="140"
					y2="72"
					className="stroke-primary/40"
					strokeWidth="3"
					strokeLinecap="round"
				/>
				<line
					x1="98"
					y1="80"
					x2="122"
					y2="80"
					className="stroke-primary/25"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
			<circle
				cx="124"
				cy="60"
				r="34"
				className="stroke-primary motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]"
				strokeWidth="2.5"
				strokeDasharray="6 5"
				fill="none"
			/>
		</svg>
	);
}

export function RolePermissionsArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Choose permissions</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="38"
					y="30"
					width="124"
					height="90"
					rx="14"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				{[0, 1, 2].map((row) => (
					<g key={row}>
						<line
							x1="54"
							y1={54 + row * 22}
							x2="94"
							y2={54 + row * 22}
							className="stroke-muted-foreground/25"
							strokeWidth="3"
							strokeLinecap="round"
						/>
						{[0, 1, 2].map((col) => (
							<rect
								key={col}
								x={108 + col * 16}
								y={48 + row * 22}
								width="12"
								height="12"
								rx="3"
								className={
									(row + col) % 2 === 0
										? "fill-primary/70"
										: "fill-card stroke-muted-foreground/30"
								}
								strokeWidth="1.5"
							/>
						))}
					</g>
				))}
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="152" cy="30" r="14" className="fill-primary" />
				<path
					d="M146 30l4 4 8-8"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</g>
		</svg>
	);
}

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

export function MemberCredentialsArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Account credentials</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="40"
					y="38"
					width="120"
					height="78"
					rx="14"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<rect
					x="58"
					y="60"
					width="84"
					height="9"
					rx="4.5"
					className="fill-muted-foreground/20"
				/>
				<rect
					x="58"
					y="80"
					width="56"
					height="9"
					rx="4.5"
					className="fill-muted-foreground/15"
				/>
				<circle
					cx="132"
					cy="92"
					r="13"
					className="fill-primary/15 stroke-primary"
					strokeWidth="2.5"
				/>
				<path
					d="M132 92v14m0-4h6"
					className="stroke-primary"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function MemberProfileArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Staff profile</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<path
					d="M84 14l16 20 16-20"
					className="stroke-muted-foreground/30"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<rect
					x="58"
					y="34"
					width="84"
					height="100"
					rx="14"
					className="fill-muted/30 stroke-muted-foreground/20"
					strokeWidth="2"
				/>
				<circle
					cx="100"
					cy="66"
					r="16"
					className="fill-primary/15 stroke-primary"
					strokeWidth="2.5"
				/>
				<rect
					x="72"
					y="94"
					width="56"
					height="9"
					rx="4.5"
					className="fill-muted-foreground/20"
				/>
				<rect
					x="82"
					y="111"
					width="36"
					height="8"
					rx="4"
					className="fill-muted-foreground/15"
				/>
			</g>
		</svg>
	);
}

export function RoleReviewArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Review the role</title>
			<g className="motion-safe:animate-[onboard-float_4.4s_ease-in-out_infinite]">
				<rect
					x="34"
					y="26"
					width="94"
					height="102"
					rx="12"
					className="fill-muted/30 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<rect
					x="48"
					y="44"
					width="52"
					height="6"
					rx="3"
					className="fill-muted-foreground/25"
				/>
				<rect
					x="48"
					y="62"
					width="66"
					height="6"
					rx="3"
					className="fill-muted-foreground/20"
				/>
				<rect
					x="48"
					y="80"
					width="42"
					height="6"
					rx="3"
					className="fill-muted-foreground/20"
				/>
				<rect
					x="48"
					y="98"
					width="58"
					height="6"
					rx="3"
					className="fill-muted-foreground/20"
				/>
			</g>
			<g className="motion-safe:animate-[onboard-float_3.8s_ease-in-out_infinite] [animation-delay:0.5s]">
				<circle
					cx="140"
					cy="98"
					r="24"
					className="fill-primary/10 stroke-primary/45"
					strokeWidth="2"
				/>
				<path
					d="M129 98l8 8 15-16"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</g>
		</svg>
	);
}
