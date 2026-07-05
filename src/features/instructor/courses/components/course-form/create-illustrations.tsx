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

/**
 * Rich, theme-aware vector illustrations for the course-creation wizard — one
 * per step. Structure is drawn with `muted-foreground`, accents with `primary`,
 * so they adapt to light/dark like the rest of the builder art.
 *
 * Unlike the CSS-keyframe empty-state art, these are powered by `motion`
 * (framer-motion) via the shared primitives in `motion-svg`: each piece draws
 * itself on in a staggered sequence, then settles into gentle idle loops. They
 * remount as the user moves between steps, so the entrance replays every time.
 * All motion is disabled under `prefers-reduced-motion`.
 */

type ArtProps = { className?: string };

const base = "h-auto w-full max-w-[280px] text-primary";

function ArtSvg({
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
			className={cn(base, className)}
			variants={stagger(0.08, 0.1)}
			initial={reduce ? "shown" : "hidden"}
			animate="shown"
		>
			<title>{label}</title>
			{children}
		</motion.svg>
	);
}

/** Reusable 4-point sparkle. */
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

/**
 * Step 1 — "What will you teach?" A fan of subject cards behind a hero card
 * crowned with a graduation cap, over a soft glow.
 */
export function TeachTopicArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Choose a category" className={className}>
			<defs>
				<radialGradient id="teach-glow" cx="50%" cy="50%" r="50%">
					<stop
						offset="0%"
						className="[stop-color:var(--primary)]"
						stopOpacity="0.16"
					/>
					<stop
						offset="70%"
						className="[stop-color:var(--primary)]"
						stopOpacity="0"
					/>
				</radialGradient>
			</defs>
			<Breathe duration={7} min={0.7}>
				<circle cx="120" cy="98" r="86" fill="url(#teach-glow)" />
			</Breathe>

			{/* fanned back cards */}
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={7}>
					<g transform="rotate(-15 82 104)">
						<rect
							x="56"
							y="72"
							width="52"
							height="66"
							rx="9"
							className="fill-muted/50 stroke-primary/35"
							strokeWidth="2"
						/>
						<rect
							x="66"
							y="84"
							width="20"
							height="20"
							rx="5"
							className="fill-primary/25"
						/>
						<line
							x1="66"
							y1="114"
							x2="98"
							y2="114"
							className="stroke-muted-foreground/30"
							strokeWidth="3"
							strokeLinecap="round"
						/>
						<line
							x1="66"
							y1="124"
							x2="90"
							y2="124"
							className="stroke-muted-foreground/25"
							strokeWidth="3"
							strokeLinecap="round"
						/>
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={8} delay={0.6}>
					<g transform="rotate(15 158 104)">
						<rect
							x="132"
							y="72"
							width="52"
							height="66"
							rx="9"
							className="fill-muted/50 stroke-primary/35"
							strokeWidth="2"
						/>
						<circle cx="152" cy="94" r="10" className="fill-primary/25" />
						<line
							x1="142"
							y1="114"
							x2="174"
							y2="114"
							className="stroke-muted-foreground/30"
							strokeWidth="3"
							strokeLinecap="round"
						/>
						<line
							x1="142"
							y1="124"
							x2="166"
							y2="124"
							className="stroke-muted-foreground/25"
							strokeWidth="3"
							strokeLinecap="round"
						/>
					</g>
				</Floaty>
			</motion.g>

			{/* hero card */}
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<rect
						x="88"
						y="58"
						width="64"
						height="82"
						rx="11"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					{/* graduation cap */}
					<path d="M120 74l24 9-24 9-24-9z" className="fill-primary" />
					<path
						d="M104 90v9c0 5 7 8 16 8s16-3 16-8v-9"
						className="stroke-primary"
						strokeWidth="2.5"
						fill="none"
						strokeLinejoin="round"
					/>
					<line
						x1="144"
						y1="83"
						x2="144"
						y2="98"
						className="stroke-primary"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<circle cx="144" cy="100" r="2.5" className="fill-primary" />
					<line
						x1="100"
						y1="122"
						x2="140"
						y2="122"
						className="stroke-muted-foreground/35"
						strokeWidth="3.5"
						strokeLinecap="round"
					/>
					<line
						x1="100"
						y1="131"
						x2="126"
						y2="131"
						className="stroke-muted-foreground/25"
						strokeWidth="3.5"
						strokeLinecap="round"
					/>
				</Floaty>
			</motion.g>

			<Spark x={62} y={52} r={6} duration={3.2} />
			<Spark x={186} y={62} r={4.5} duration={2.6} delay={0.5} />
			<Spark x={176} y={150} r={5} duration={3.6} delay={0.9} />
		</ArtSvg>
	);
}

/**
 * Step 2 — "A working title." A course hero card with a play button and a
 * headline being typed, its underline drawing on and a blinking caret.
 */
export function WorkingTitleArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Give it a title" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					{/* card */}
					<rect
						x="52"
						y="40"
						width="136"
						height="110"
						rx="14"
						className="fill-card stroke-primary/40"
						strokeWidth="2.5"
					/>
					{/* thumbnail band */}
					<path
						d="M52 54a14 14 0 0114-14h108a14 14 0 0114 14v40H52z"
						className="fill-primary/10"
					/>
					{/* play button */}
					<Breathe duration={2.6} min={0.55}>
						<circle cx="120" cy="74" r="17" className="fill-primary" />
						<path d="M114 66l13 8-13 8z" className="fill-primary-foreground" />
					</Breathe>
				</Floaty>
			</motion.g>

			{/* headline being written */}
			<line
				x1="70"
				y1="114"
				x2="150"
				y2="114"
				className="stroke-muted-foreground/35"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<line
				x1="70"
				y1="128"
				x2="120"
				y2="128"
				className="stroke-muted-foreground/20"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			{/* animated underline */}
			<DrawPath
				d="M70 121h74"
				className="stroke-primary"
				strokeWidth="2.5"
				strokeLinecap="round"
				fill="none"
			/>
			{/* blinking caret */}
			<Breathe duration={1.1} min={0}>
				<rect
					x="152"
					y="108"
					width="3"
					height="14"
					rx="1.5"
					className="fill-primary"
				/>
			</Breathe>

			<Spark x={44} y={44} r={5.5} duration={3} />
			<Spark x={196} y={126} r={5} duration={3.4} delay={0.7} />
		</ArtSvg>
	);
}

/**
 * Step 3 — "Describe your course." A page whose lines write themselves on,
 * with a bobbing pencil and a bright idea bulb.
 */
export function DescribeArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Describe your course" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={7}>
					{/* page */}
					<rect
						x="58"
						y="30"
						width="112"
						height="132"
						rx="10"
						className="fill-card stroke-primary/40"
						strokeWidth="2.5"
					/>
					{/* heading */}
					<rect
						x="74"
						y="46"
						width="52"
						height="9"
						rx="4.5"
						className="fill-primary/30"
					/>
					{/* body lines draw on */}
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M74 74h80" fill="none" />
						<DrawPath d="M74 88h80" fill="none" />
						<DrawPath d="M74 102h58" fill="none" />
						<DrawPath d="M74 122h80" fill="none" />
						<DrawPath d="M74 136h44" fill="none" />
					</g>
				</Floaty>
			</motion.g>

			{/* idea bulb */}
			<motion.g variants={popIn}>
				<Floaty amount={7} duration={5} delay={0.4}>
					<Breathe duration={2.8} min={0.6}>
						<circle
							cx="176"
							cy="52"
							r="15"
							className="fill-primary/15 stroke-primary/50"
							strokeWidth="2"
						/>
						<path
							d="M176 44a7 7 0 00-4 12v3h8v-3a7 7 0 00-4-12z"
							className="fill-primary"
						/>
						<line
							x1="172"
							y1="63"
							x2="180"
							y2="63"
							className="stroke-primary"
							strokeWidth="2"
							strokeLinecap="round"
						/>
					</Breathe>
					<g
						className="stroke-primary/45"
						strokeWidth="2"
						strokeLinecap="round"
					>
						<line x1="196" y1="42" x2="202" y2="39" />
						<line x1="197" y1="54" x2="204" y2="55" />
						<line x1="192" y1="30" x2="196" y2="25" />
					</g>
				</Floaty>
			</motion.g>

			{/* pencil */}
			<motion.g variants={popIn}>
				<Floaty amount={4} duration={4.5} delay={0.2}>
					<g transform="rotate(38 150 140)">
						<rect
							x="144"
							y="112"
							width="12"
							height="46"
							rx="3"
							className="fill-primary/20 stroke-primary/50"
							strokeWidth="2"
						/>
						<path d="M144 158l6 12 6-12z" className="fill-primary" />
						<line
							x1="144"
							y1="124"
							x2="156"
							y2="124"
							className="stroke-primary/50"
							strokeWidth="2"
						/>
					</g>
				</Floaty>
			</motion.g>
		</ArtSvg>
	);
}

/**
 * Step — "Add media." A photo card with a mountain/sun scene and an upload
 * arrow floating up into it, plus a small play button for the promo video.
 */
export function MediaArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add course media" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="46"
						y="38"
						width="148"
						height="104"
						rx="12"
						className="fill-card stroke-primary/40"
						strokeWidth="2.5"
					/>
					<Breathe duration={5} min={0.75}>
						<circle cx="82" cy="66" r="9" className="fill-primary/30" />
					</Breathe>
					<path
						d="M54 122l34-30 26 20 20-16 32 26v10a6 6 0 01-6 6H60a6 6 0 01-6-6z"
						className="fill-primary/15"
					/>
				</Floaty>
			</motion.g>

			{/* upload arrow rising into the card */}
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={3.4}>
					<DrawPath
						d="M120 176v-30M108 158l12-14 12 14"
						className="stroke-primary"
						strokeWidth="3.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						fill="none"
					/>
				</Floaty>
			</motion.g>

			{/* promo-video play chip */}
			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5.5} delay={0.5}>
					<Breathe duration={2.6} min={0.6}>
						<circle
							cx="176"
							cy="120"
							r="15"
							className="fill-primary stroke-card"
							strokeWidth="3"
						/>
						<path d="M171 113l11 7-11 7z" className="fill-primary-foreground" />
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={40} y={30} r={5} duration={3} />
			<Spark x={202} y={54} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

/**
 * Step — "Set your price." A price tag swinging gently, with a coin stack
 * and sparkle accents.
 */
export function PricingArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Set course pricing" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<g transform="rotate(-8 120 96)">
						<path
							d="M76 54h58l38 38-58 58-38-38a12 12 0 010-17z"
							className="fill-card stroke-primary/45"
							strokeWidth="2.5"
						/>
						<circle
							cx="96"
							cy="74"
							r="9"
							className="fill-primary/20 stroke-primary/50"
							strokeWidth="2"
						/>
					</g>
				</Floaty>
			</motion.g>

			<Breathe duration={3.2} min={0.55}>
				<text
					x="120"
					y="112"
					textAnchor="middle"
					className="fill-primary text-[26px] font-bold"
				>
					$
				</text>
			</Breathe>

			{/* coin stack */}
			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5} delay={0.3}>
					<ellipse
						cx="70"
						cy="150"
						rx="20"
						ry="7"
						className="fill-primary/15 stroke-primary/40"
						strokeWidth="2"
					/>
					<ellipse
						cx="70"
						cy="141"
						rx="20"
						ry="7"
						className="fill-primary/20 stroke-primary/40"
						strokeWidth="2"
					/>
					<ellipse
						cx="70"
						cy="132"
						rx="20"
						ry="7"
						className="fill-primary/25 stroke-primary/45"
						strokeWidth="2"
					/>
				</Floaty>
			</motion.g>

			<Spark x={188} y={140} r={5.5} duration={3.4} />
			<Spark x={168} y={40} r={4.5} duration={2.6} delay={0.4} />
		</ArtSvg>
	);
}
