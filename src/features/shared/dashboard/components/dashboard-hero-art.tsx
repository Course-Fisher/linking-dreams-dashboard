import { motion } from "motion/react";
import {
	Breathe,
	DrawPath,
	Floaty,
	popIn,
	riseIn,
	stagger,
	usePointerParallax,
} from "#/components/shared/motion-svg";
import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

/**
 * Rich, animated welcome illustration for the dashboard header — a small
 * analytics scene that assembles itself on mount: an axis draws on, gradient
 * bars rise + gently bob, a trend line strokes across them, and a coin badge
 * pops in and floats. Two depth layers drift with the pointer for parallax.
 *
 * Built on the shared `motion-svg` primitives, so it's decorative
 * (`aria-hidden`), theme-aware (colors from `primary`/`muted` tokens), and
 * fully still under `prefers-reduced-motion` — it snaps to the finished frame.
 */
export function DashboardHeroArt({ className }: ArtProps) {
	const near = usePointerParallax(10);
	const far = usePointerParallax(4);

	return (
		<motion.svg
			viewBox="0 0 220 160"
			fill="none"
			aria-hidden="true"
			variants={stagger(0.14, 0.15)}
			initial="hidden"
			animate="shown"
			className={cn("h-auto w-56 text-primary", className)}
		>
			{/* soft backing panel — furthest layer, drifts least */}
			<motion.g style={far}>
				<motion.rect
					variants={riseIn}
					x="24"
					y="20"
					width="172"
					height="120"
					rx="16"
					className="fill-muted/30 stroke-muted-foreground/15"
					strokeWidth="2"
				/>
				<g className="stroke-muted-foreground/15" strokeWidth="1.5">
					<line x1="40" y1="118" x2="180" y2="118" />
					<line x1="40" y1="90" x2="180" y2="90" strokeDasharray="3 5" />
					<line x1="40" y1="62" x2="180" y2="62" strokeDasharray="3 5" />
				</g>
			</motion.g>

			{/* bars + trend — nearer layer, more parallax travel */}
			<motion.g style={near}>
				{/* axis */}
				<DrawPath
					d="M40 34V118H182"
					className="stroke-muted-foreground/40"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>

				{/* gradient bars, each bobbing on its own phase */}
				<defs>
					<linearGradient id="hero-bar" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
						<stop offset="100%" stopColor="currentColor" stopOpacity="0.4" />
					</linearGradient>
				</defs>
				<Floaty amount={4} duration={5} delay={0}>
					<motion.rect
						variants={popIn}
						x="58"
						y="92"
						width="18"
						height="26"
						rx="4"
						fill="url(#hero-bar)"
						className="text-primary/70"
					/>
				</Floaty>
				<Floaty amount={5} duration={5.5} delay={0.4}>
					<motion.rect
						variants={popIn}
						x="88"
						y="72"
						width="18"
						height="46"
						rx="4"
						fill="url(#hero-bar)"
						className="text-primary/85"
					/>
				</Floaty>
				<Floaty amount={6} duration={6} delay={0.8}>
					<motion.rect
						variants={popIn}
						x="118"
						y="54"
						width="18"
						height="64"
						rx="4"
						fill="url(#hero-bar)"
					/>
				</Floaty>
				<Floaty amount={5} duration={5.2} delay={1.1}>
					<motion.rect
						variants={popIn}
						x="148"
						y="78"
						width="18"
						height="40"
						rx="4"
						fill="url(#hero-bar)"
						className="text-primary/80"
					/>
				</Floaty>

				{/* trend line sweeping across the bar tops */}
				<DrawPath
					d="M50 96C74 92 84 66 108 60S150 58 176 44"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</motion.g>

			{/* floating coin badge — closest, most travel */}
			<motion.g style={usePointerParallax(16)}>
				<Floaty amount={7} duration={4.5}>
					<Breathe duration={4} min={0.85}>
						<motion.g variants={popIn}>
							<circle cx="176" cy="40" r="15" className="fill-primary" />
							<path
								d="M176 31v18M171 36h8a3 3 0 010 6h-8m0 0h9"
								className="stroke-primary-foreground"
								strokeWidth="2.2"
								strokeLinecap="round"
								strokeLinejoin="round"
								fill="none"
							/>
						</motion.g>
					</Breathe>
				</Floaty>
			</motion.g>
		</motion.svg>
	);
}
