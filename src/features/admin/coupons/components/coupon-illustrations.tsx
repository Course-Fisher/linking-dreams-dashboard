import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import {
	Breathe,
	DrawPath,
	Floaty,
	popIn,
	stagger,
} from "#/components/shared/motion-svg";
import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";
const stepClass = "h-auto w-full max-w-[260px] text-primary";

export function CouponEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No coupons</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="34"
					y="46"
					width="132"
					height="58"
					rx="12"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<line
					x1="100"
					y1="46"
					x2="100"
					y2="104"
					className="stroke-muted-foreground/25"
					strokeWidth="2"
					strokeDasharray="1 8"
					strokeLinecap="round"
				/>
				<circle cx="100" cy="46" r="7" className="fill-background" />
				<circle cx="100" cy="104" r="7" className="fill-background" />
				<g
					className="stroke-muted-foreground/40"
					strokeWidth="3"
					strokeLinecap="round"
				>
					<line x1="50" y1="66" x2="80" y2="66" />
					<line x1="50" y1="82" x2="72" y2="82" />
				</g>
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="140" cy="34" r="16" className="fill-primary" />
				<circle cx="134" cy="29" r="2.4" className="fill-primary-foreground" />
				<circle cx="146" cy="39" r="2.4" className="fill-primary-foreground" />
				<line
					x1="134"
					y1="39"
					x2="146"
					y2="29"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.2"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

function StepArt({
	label,
	className,
	children,
}: {
	label: string;
	className?: string;
	children: ReactNode;
}) {
	const reduce = useReducedMotion();
	return (
		<motion.svg
			viewBox="0 0 240 190"
			fill="none"
			aria-hidden="true"
			className={cn(stepClass, className)}
			variants={stagger(0.08, 0.1)}
			initial={reduce ? "shown" : "hidden"}
			animate="shown"
		>
			<title>{label}</title>
			{children}
		</motion.svg>
	);
}

function Spark({
	x,
	y,
	r = 5,
	duration = 3,
	delay = 0,
}: {
	x: number;
	y: number;
	r?: number;
	duration?: number;
	delay?: number;
}) {
	return (
		<Breathe duration={duration} delay={delay} min={0.35}>
			<path
				d={`M${x} ${y - r}c.4 ${r * 0.55} .6 ${r * 0.55} ${r} ${r} -${r * 0.4} .4 -${r * 0.4} .6 -${r} ${r} -.4 -${r * 0.55} -.6 -${r * 0.55} -${r} -${r} ${r * 0.4} -.4 ${r * 0.4} -.6 ${r} -${r}z`}
				className="fill-primary"
			/>
		</Breathe>
	);
}

export function CouponCodeArt({ className }: ArtProps) {
	return (
		<StepArt label="Name the coupon" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="38"
						y="66"
						width="164"
						height="72"
						rx="14"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<line
						x1="146"
						y1="66"
						x2="146"
						y2="138"
						className="stroke-primary/40"
						strokeWidth="2"
						strokeDasharray="2 8"
						strokeLinecap="round"
					/>
					<circle cx="146" cy="66" r="8" className="fill-background" />
					<circle cx="146" cy="138" r="8" className="fill-background" />
					<g
						className="stroke-muted-foreground/35"
						strokeWidth="4"
						strokeLinecap="round"
					>
						<DrawPath d="M58 92h68" fill="none" />
						<DrawPath d="M58 112h44" fill="none" />
					</g>
					<g
						className="stroke-primary"
						strokeWidth="3"
						strokeLinecap="round"
						fill="none"
					>
						<circle cx="167" cy="95" r="4" />
						<circle cx="181" cy="109" r="4" />
						<path d="M182 92l-16 20" />
					</g>
				</Floaty>
			</motion.g>

			<Spark x={44} y={48} r={5} duration={3} />
			<Spark x={198} y={150} r={4.5} duration={2.8} delay={0.6} />
		</StepArt>
	);
}

export function CouponLimitsArt({ className }: ArtProps) {
	return (
		<StepArt label="Set the limits" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6}>
					<rect
						x="52"
						y="46"
						width="136"
						height="102"
						rx="12"
						className="fill-card stroke-muted-foreground/25"
						strokeWidth="2.5"
					/>
				</Floaty>
			</motion.g>

			{[0, 1, 2].map((i) => (
				<motion.g key={i} variants={popIn}>
					<rect
						x="70"
						y={64 + i * 28}
						width="100"
						height="18"
						rx="9"
						className={
							i === 2
								? "fill-muted/50 stroke-muted-foreground/25"
								: "fill-primary/15 stroke-primary/50"
						}
						strokeWidth="2"
					/>
					{i < 2 && (
						<DrawPath
							d={`M78 ${73 + i * 28}l5 5 9-10`}
							className="stroke-primary"
							strokeWidth="2.6"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
					)}
				</motion.g>
			))}

			<Spark x={196} y={58} r={5} duration={3.2} />
			<Spark x={48} y={150} r={4} duration={2.6} delay={0.4} />
		</StepArt>
	);
}

export function CouponScopeArt({ className }: ArtProps) {
	return (
		<StepArt label="Choose where it applies" className={className}>
			<Breathe duration={7} min={0.75}>
				<circle cx="120" cy="96" r="52" className="fill-primary/10" />
			</Breathe>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6.5}>
					<circle
						cx="120"
						cy="96"
						r="42"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<g className="stroke-muted-foreground/35" strokeWidth="2" fill="none">
						<ellipse cx="120" cy="96" rx="18" ry="42" />
						<line x1="78" y1="96" x2="162" y2="96" />
						<path d="M84 74c22 10 50 10 72 0" />
						<path d="M84 118c22-10 50-10 72 0" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={7} duration={5} delay={0.3}>
					<rect
						x="150"
						y="42"
						width="52"
						height="38"
						rx="8"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<g
						className="stroke-muted-foreground/35"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M160 56h32" fill="none" />
						<DrawPath d="M160 68h20" fill="none" />
					</g>
				</Floaty>
			</motion.g>

			<Spark x={54} y={54} r={5} duration={3} />
			<Spark x={190} y={144} r={4.5} duration={2.8} delay={0.5} />
		</StepArt>
	);
}
