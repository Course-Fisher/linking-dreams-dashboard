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

const base = "h-auto w-full max-w-[260px] text-primary";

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

export function SectionDetailsArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Name your section" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={7}>
					<rect
						x="70"
						y="46"
						width="108"
						height="26"
						rx="8"
						className="fill-muted/50 stroke-primary/30"
						strokeWidth="2"
					/>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<rect
						x="56"
						y="66"
						width="128"
						height="88"
						rx="12"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<rect
						x="70"
						y="82"
						width="24"
						height="24"
						rx="7"
						className="fill-primary/20 stroke-primary/50"
						strokeWidth="2"
					/>
					<text
						x="82"
						y="99"
						textAnchor="middle"
						className="fill-primary text-[13px] font-bold"
					>
						1
					</text>
					<rect
						x="104"
						y="84"
						width="62"
						height="9"
						rx="4.5"
						className="fill-primary/30"
					/>
					<rect
						x="104"
						y="98"
						width="44"
						height="7"
						rx="3.5"
						className="fill-muted-foreground/25"
					/>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M72 124h96" fill="none" />
						<DrawPath d="M72 138h64" fill="none" />
					</g>
				</Floaty>
			</motion.g>

			<Spark x={48} y={58} r={5.5} duration={3.2} />
			<Spark x={192} y={70} r={4.5} duration={2.6} delay={0.5} />
			<Spark x={184} y={150} r={5} duration={3.6} delay={0.9} />
		</ArtSvg>
	);
}

export function SectionAccessArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Set section access" className={className}>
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

export function LessonBasicsArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Name your lesson" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="52"
						y="40"
						width="136"
						height="110"
						rx="14"
						className="fill-card stroke-primary/40"
						strokeWidth="2.5"
					/>
					<path
						d="M52 54a14 14 0 0114-14h108a14 14 0 0114 14v40H52z"
						className="fill-primary/10"
					/>
					<Breathe duration={2.6} min={0.55}>
						<circle cx="120" cy="74" r="17" className="fill-primary" />
						<path d="M114 66l13 8-13 8z" className="fill-primary-foreground" />
					</Breathe>
				</Floaty>
			</motion.g>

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
			<DrawPath
				d="M70 121h74"
				className="stroke-primary"
				strokeWidth="2.5"
				strokeLinecap="round"
				fill="none"
			/>

			<Spark x={44} y={44} r={5.5} duration={3} />
			<Spark x={196} y={126} r={5} duration={3.4} delay={0.7} />
		</ArtSvg>
	);
}

export function LessonContentArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add lesson content" className={className}>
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
					<rect
						x="58"
						y="50"
						width="124"
						height="62"
						rx="7"
						className="fill-primary/10"
					/>
					<Breathe duration={2.6} min={0.6}>
						<circle
							cx="120"
							cy="81"
							r="15"
							className="fill-primary stroke-card"
							strokeWidth="3"
						/>
						<path d="M115 74l11 7-11 7z" className="fill-primary-foreground" />
					</Breathe>
					<line
						x1="58"
						y1="124"
						x2="182"
						y2="124"
						className="stroke-muted-foreground/25"
						strokeWidth="3"
						strokeLinecap="round"
					/>
					<DrawPath
						d="M58 124h74"
						className="stroke-primary"
						strokeWidth="3"
						strokeLinecap="round"
						fill="none"
					/>
					<Breathe duration={2.4} min={0.7}>
						<circle cx="132" cy="124" r="4.5" className="fill-primary" />
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={40} y={30} r={5} duration={3} />
			<Spark x={202} y={54} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function VisibilityArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Visibility" className={className}>
			<defs>
				<radialGradient id="vis-glow" cx="50%" cy="50%" r="50%">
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
				<circle cx="120" cy="82" r="80" fill="url(#vis-glow)" />
			</Breathe>

			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<path
						d="M64 82c14-24 42-38 56-38s42 14 56 38c-14 24-42 38-56 38S78 106 64 82z"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<Breathe duration={2.8} min={0.5}>
						<circle cx="120" cy="82" r="18" className="fill-primary/20" />
						<circle cx="120" cy="82" r="9" className="fill-primary" />
						<circle
							cx="124"
							cy="78"
							r="3"
							className="fill-primary-foreground"
						/>
					</Breathe>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5} delay={0.3}>
					<rect
						x="86"
						y="142"
						width="68"
						height="28"
						rx="14"
						className="fill-primary/15 stroke-primary/45"
						strokeWidth="2"
					/>
					<Breathe duration={2.6} min={0.7}>
						<circle cx="140" cy="156" r="10" className="fill-primary" />
						<path
							d="M136 156l3 3 5-6"
							className="stroke-primary-foreground"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={54} y={44} r={5} duration={3} />
			<Spark x={190} y={54} r={4.5} duration={2.8} delay={0.6} />
			<Spark x={182} y={150} r={5} duration={3.4} delay={0.9} />
		</ArtSvg>
	);
}

export function RevenueSplitArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Revenue split" className={className}>
			<defs>
				<radialGradient id="split-glow" cx="50%" cy="50%" r="50%">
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
				<circle cx="120" cy="96" r="80" fill="url(#split-glow)" />
			</Breathe>

			<motion.g variants={popIn}>
				<rect
					x="40"
					y="128"
					width="160"
					height="30"
					rx="15"
					className="fill-muted stroke-primary/30"
					strokeWidth="2"
				/>
				<rect
					x="40"
					y="128"
					width="96"
					height="30"
					rx="15"
					className="fill-primary"
				/>
				<rect
					x="136"
					y="128"
					width="64"
					height="30"
					rx="15"
					className="fill-primary/25"
				/>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<circle
						cx="136"
						cy="66"
						r="32"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<Breathe duration={2.8} min={0.6}>
						<text
							x="136"
							y="74"
							textAnchor="middle"
							className="fill-primary text-[20px] font-bold"
						>
							%
						</text>
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={54} y={54} r={5} duration={3} />
			<Spark x={198} y={72} r={4.5} duration={2.8} delay={0.6} />
			<Spark x={186} y={158} r={5} duration={3.4} delay={0.9} />
		</ArtSvg>
	);
}

export function RejectCourseArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Reject this course" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6}>
					<rect
						x="56"
						y="46"
						width="128"
						height="98"
						rx="12"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<rect
						x="74"
						y="64"
						width="62"
						height="9"
						rx="4.5"
						className="fill-primary/30"
					/>
					<rect
						x="74"
						y="78"
						width="44"
						height="7"
						rx="3.5"
						className="fill-muted-foreground/25"
					/>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M74 104h96" fill="none" />
						<DrawPath d="M74 118h64" fill="none" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Breathe duration={2.6} min={0.7}>
					<g transform="rotate(-12 150 108)">
						<circle
							cx="150"
							cy="108"
							r="30"
							className="fill-card stroke-primary"
							strokeWidth="3"
						/>
						<path
							d="M138 96l24 24M162 96l-24 24"
							className="stroke-primary"
							strokeWidth="4"
							strokeLinecap="round"
						/>
					</g>
				</Breathe>
			</motion.g>

			<Spark x={48} y={40} r={5} duration={3} />
			<Spark x={196} y={60} r={4.5} duration={2.8} delay={0.5} />
			<Spark x={186} y={158} r={5} duration={3.4} delay={0.9} />
		</ArtSvg>
	);
}

export function RequestChangesArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Request changes" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6}>
					<rect
						x="56"
						y="46"
						width="128"
						height="98"
						rx="12"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<rect
						x="74"
						y="64"
						width="62"
						height="9"
						rx="4.5"
						className="fill-primary/30"
					/>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M74 90h96" fill="none" />
						<DrawPath d="M74 104h84" fill="none" />
					</g>
					<DrawPath
						d="M74 118h64"
						className="stroke-primary/60"
						strokeWidth="3"
						strokeLinecap="round"
						fill="none"
					/>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={7} duration={5} delay={0.2}>
					<g transform="rotate(45 168 128)">
						<rect
							x="160"
							y="96"
							width="16"
							height="56"
							rx="4"
							className="fill-primary/20 stroke-primary/60"
							strokeWidth="2"
						/>
						<path
							d="M160 96l8-14 8 14z"
							className="fill-primary stroke-primary/60"
							strokeWidth="2"
						/>
					</g>
				</Floaty>
			</motion.g>

			<Spark x={48} y={40} r={5} duration={3} />
			<Spark x={196} y={60} r={4.5} duration={2.8} delay={0.5} />
			<Spark x={186} y={158} r={5} duration={3.4} delay={0.9} />
		</ArtSvg>
	);
}

export function MegaphoneArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Write your announcement" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<g transform="rotate(-18 116 96)">
						<path
							d="M74 84l58-26v56l-58-26z"
							className="fill-card stroke-primary/50"
							strokeWidth="2.5"
							strokeLinejoin="round"
						/>
						<rect
							x="60"
							y="76"
							width="18"
							height="24"
							rx="4"
							className="fill-primary/25 stroke-primary/50"
							strokeWidth="2"
						/>
						<rect
							x="118"
							y="88"
							width="8"
							height="26"
							rx="3"
							className="fill-primary/30"
						/>
					</g>
				</Floaty>
			</motion.g>

			<g
				className="stroke-primary"
				strokeWidth="2.5"
				strokeLinecap="round"
				fill="none"
			>
				<Breathe duration={2.4} min={0.3}>
					<path d="M150 66c6 6 6 22 0 28" />
				</Breathe>
				<Breathe duration={2.4} min={0.2} delay={0.3}>
					<path d="M162 58c12 10 12 34 0 44" />
				</Breathe>
			</g>

			<Spark x={182} y={62} r={5} duration={3} />
			<Spark x={176} y={120} r={4.5} duration={2.8} delay={0.5} />
			<Spark x={58} y={128} r={5} duration={3.4} delay={0.9} />
		</ArtSvg>
	);
}

export function NoteArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Write your note" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<g transform="rotate(-6 120 96)">
						<path
							d="M78 52h68a6 6 0 0 1 6 6v58l-22 22H78a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6z"
							className="fill-card stroke-primary/50"
							strokeWidth="2.5"
							strokeLinejoin="round"
						/>
						<path
							d="M152 116l-22 22v-16a6 6 0 0 1 6-6z"
							className="fill-primary/20 stroke-primary/50"
							strokeWidth="2"
							strokeLinejoin="round"
						/>
						<g
							className="stroke-primary/60"
							strokeWidth="2.5"
							strokeLinecap="round"
						>
							<DrawPath d="M86 70h52" />
							<DrawPath d="M86 84h52" />
							<DrawPath d="M86 98h34" />
						</g>
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Breathe duration={2.6} min={0.55}>
					<g transform="rotate(38 168 118)">
						<rect
							x="160"
							y="70"
							width="16"
							height="70"
							rx="4"
							className="fill-primary/25 stroke-primary/50"
							strokeWidth="2"
						/>
						<path d="M160 140l8 14 8-14z" className="fill-primary" />
						<path
							d="M160 82h16"
							className="stroke-primary/50"
							strokeWidth="2"
						/>
					</g>
				</Breathe>
			</motion.g>

			<Spark x={60} y={64} r={4.5} duration={3} />
			<Spark x={186} y={150} r={4} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function AudienceArt({ className }: ArtProps) {
	function Person({
		cx,
		cy,
		scale = 1,
		accent = false,
		delay = 0,
	}: {
		cx: number;
		cy: number;
		scale?: number;
		accent?: boolean;
		delay?: number;
	}) {
		const head = accent ? "fill-primary" : "fill-primary/25";
		const body = accent
			? "fill-primary/30 stroke-primary/60"
			: "fill-muted/60 stroke-primary/35";
		return (
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6} delay={delay}>
					<g transform={`translate(${cx} ${cy}) scale(${scale})`}>
						<circle cx="0" cy="-14" r="12" className={head} />
						<path
							d="M-20 22a20 20 0 0140 0v4h-40z"
							className={body}
							strokeWidth="2"
						/>
					</g>
				</Floaty>
			</motion.g>
		);
	}
	return (
		<ArtSvg label="Choose your audience" className={className}>
			<Person cx={70} cy={92} scale={0.85} delay={0.1} />
			<Person cx={170} cy={92} scale={0.85} delay={0.3} />
			<Person cx={120} cy={80} scale={1.1} accent delay={0} />

			<Spark x={48} y={56} r={5} duration={3} />
			<Spark x={196} y={60} r={4.5} duration={2.8} delay={0.5} />
		</ArtSvg>
	);
}

export function ResourceArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add a resource" className={className}>
			<defs>
				<radialGradient id="res-glow" cx="50%" cy="50%" r="50%">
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
				<circle cx="120" cy="95" r="80" fill="url(#res-glow)" />
			</Breathe>

			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<rect
						x="78"
						y="48"
						width="84"
						height="104"
						rx="11"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<path
						d="M140 48l22 22h-22z"
						className="fill-primary/20 stroke-primary/50"
						strokeWidth="2"
						strokeLinejoin="round"
					/>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M92 92h56" fill="none" />
						<DrawPath d="M92 106h56" fill="none" />
						<DrawPath d="M92 120h36" fill="none" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={5} delay={0.3}>
					<path
						d="M150 44v22a12 12 0 01-24 0V40a7 7 0 0114 0v24a2 2 0 01-4 0V46"
						className="stroke-primary"
						strokeWidth="3"
						strokeLinecap="round"
						fill="none"
					/>
				</Floaty>
			</motion.g>

			<Spark x={62} y={52} r={5} duration={3} />
			<Spark x={176} y={132} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function ScheduleArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Schedule the session" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="60"
						y="52"
						width="120"
						height="104"
						rx="12"
						className="fill-card stroke-primary/45"
						strokeWidth="2.5"
					/>
					<path
						d="M60 66a12 12 0 0112-12h96a12 12 0 0112 12v10H60z"
						className="fill-primary/15"
					/>
					<line
						x1="84"
						y1="46"
						x2="84"
						y2="62"
						className="stroke-primary"
						strokeWidth="4"
						strokeLinecap="round"
					/>
					<line
						x1="156"
						y1="46"
						x2="156"
						y2="62"
						className="stroke-primary"
						strokeWidth="4"
						strokeLinecap="round"
					/>
					<g className="fill-muted-foreground/25">
						<circle cx="84" cy="98" r="5" />
						<circle cx="108" cy="98" r="5" />
						<circle cx="132" cy="98" r="5" />
						<circle cx="84" cy="122" r="5" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={5} delay={0.3}>
					<Breathe duration={3} min={0.7}>
						<circle
							cx="150"
							cy="128"
							r="20"
							className="fill-card stroke-primary"
							strokeWidth="2.5"
						/>
						<path
							d="M150 116v13l8 5"
							className="stroke-primary"
							strokeWidth="3"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={50} y={44} r={5} duration={3} />
			<Spark x={194} y={70} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function LinkArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add a meeting link" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<g
						className="stroke-primary"
						strokeWidth="7"
						strokeLinecap="round"
						fill="none"
					>
						<path d="M104 96l-16 16a20 20 0 01-28-28l16-16a20 20 0 0128 0" />
						<path d="M136 84l16-16a20 20 0 0128 28l-16 16a20 20 0 01-28 0" />
					</g>
					<Breathe duration={2.6} min={0.5}>
						<line
							x1="100"
							y1="108"
							x2="140"
							y2="72"
							className="stroke-primary/50"
							strokeWidth="4"
							strokeLinecap="round"
						/>
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={54} y={60} r={5} duration={3} />
			<Spark x={188} y={128} r={4.5} duration={2.8} delay={0.5} />
		</ArtSvg>
	);
}

export function OfferLayoutArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Choose the offer layout" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={7}>
					<g transform="rotate(-10 78 100)">
						<rect
							x="44"
							y="62"
							width="62"
							height="76"
							rx="10"
							className="fill-card stroke-primary/35"
							strokeWidth="2.5"
						/>
						<rect
							x="56"
							y="76"
							width="38"
							height="8"
							rx="4"
							className="fill-primary/30"
						/>
						<rect
							x="56"
							y="92"
							width="28"
							height="6"
							rx="3"
							className="fill-muted-foreground/25"
						/>
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6} delay={0.25}>
					<g transform="rotate(10 162 100)">
						<rect
							x="134"
							y="62"
							width="62"
							height="76"
							rx="10"
							className="fill-card stroke-primary/35"
							strokeWidth="2.5"
						/>
						<rect
							x="146"
							y="76"
							width="38"
							height="8"
							rx="4"
							className="fill-primary/30"
						/>
						<rect
							x="146"
							y="92"
							width="28"
							height="6"
							rx="3"
							className="fill-muted-foreground/25"
						/>
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<rect
						x="94"
						y="90"
						width="52"
						height="44"
						rx="6"
						className="fill-primary/15 stroke-primary/55"
						strokeWidth="2.5"
					/>
					<rect
						x="88"
						y="76"
						width="64"
						height="18"
						rx="5"
						className="fill-card stroke-primary/55"
						strokeWidth="2.5"
					/>
					<line
						x1="120"
						y1="76"
						x2="120"
						y2="134"
						className="stroke-primary/55"
						strokeWidth="2.5"
					/>
					<Breathe duration={2.8} min={0.5}>
						<path
							d="M120 76c-13-3-17-17-7-19 7-1 8 10 7 19zm0 0c13-3 17-17 7-19-7-1-8 10-7 19z"
							className="fill-primary/40 stroke-primary/60"
							strokeWidth="2"
						/>
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={48} y={44} r={5} duration={3} />
			<Spark x={196} y={52} r={4.5} duration={2.8} delay={0.5} />
			<Spark x={186} y={160} r={5} duration={3.4} delay={0.9} />
		</ArtSvg>
	);
}

export function OfferChoicesArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add the choices" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6.5}>
					<g>
						<rect
							x="48"
							y="30"
							width="144"
							height="32"
							rx="10"
							className="fill-card stroke-primary/50"
							strokeWidth="2.5"
						/>
						<circle
							cx="70"
							cy="46"
							r="9"
							className="fill-primary/20 stroke-primary/60"
							strokeWidth="2"
						/>
						<DrawPath
							d="M66 46l3 3 6-7"
							className="stroke-primary"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
						<rect
							x="90"
							y="42"
							width="80"
							height="8"
							rx="4"
							className="fill-primary/30"
						/>
					</g>

					<g>
						<rect
							x="48"
							y="70"
							width="144"
							height="32"
							rx="10"
							className="fill-card stroke-primary/50"
							strokeWidth="2.5"
						/>
						<circle
							cx="70"
							cy="86"
							r="9"
							className="fill-primary/20 stroke-primary/60"
							strokeWidth="2"
						/>
						<DrawPath
							d="M66 86l3 3 6-7"
							className="stroke-primary"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
						<rect
							x="90"
							y="82"
							width="62"
							height="8"
							rx="4"
							className="fill-primary/30"
						/>
					</g>

					<g>
						<rect
							x="48"
							y="110"
							width="144"
							height="32"
							rx="10"
							className="fill-muted/40 stroke-muted-foreground/25"
							strokeWidth="2.5"
							strokeDasharray="6 5"
						/>
						<circle
							cx="70"
							cy="126"
							r="9"
							className="stroke-muted-foreground/30"
							strokeWidth="2"
							fill="none"
						/>
						<rect
							x="90"
							y="122"
							width="44"
							height="8"
							rx="4"
							className="fill-muted-foreground/20"
						/>
					</g>

					<g>
						<rect
							x="48"
							y="150"
							width="144"
							height="32"
							rx="10"
							className="fill-muted/40 stroke-muted-foreground/25"
							strokeWidth="2.5"
							strokeDasharray="6 5"
						/>
						<circle
							cx="70"
							cy="166"
							r="9"
							className="stroke-muted-foreground/30"
							strokeWidth="2"
							fill="none"
						/>
						<rect
							x="90"
							y="162"
							width="34"
							height="8"
							rx="4"
							className="fill-muted-foreground/20"
						/>
					</g>
				</Floaty>
			</motion.g>

			<Spark x={34} y={40} r={5} duration={3} />
			<Spark x={210} y={120} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function OfferImageArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add an image" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="48"
						y="30"
						width="144"
						height="98"
						rx="12"
						className="fill-card stroke-primary/45"
						strokeWidth="2.5"
					/>
					<Breathe duration={3} min={0.55}>
						<circle cx="80" cy="58" r="9" className="fill-primary/50" />
					</Breathe>
					<path
						d="M62 122l32-38 22 24 16-18 40 32z"
						className="fill-primary/25 stroke-primary/50"
						strokeWidth="2.5"
						strokeLinejoin="round"
					/>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5} delay={0.3}>
					<g
						className="stroke-primary"
						strokeWidth="4"
						strokeLinecap="round"
						strokeLinejoin="round"
						fill="none"
					>
						<DrawPath d="M120 176v-30" />
						<path d="M110 156l10-10 10 10" />
					</g>
				</Floaty>
			</motion.g>

			<Spark x={40} y={38} r={5} duration={3} />
			<Spark x={204} y={62} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function CertificateBrandArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add your logo and color" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="60"
						y="40"
						width="120"
						height="90"
						rx="12"
						className="fill-card stroke-primary/45"
						strokeWidth="2.5"
					/>
					<rect
						x="80"
						y="58"
						width="40"
						height="40"
						rx="8"
						className="fill-primary/15 stroke-primary/50"
						strokeWidth="2"
					/>
					<circle cx="92" cy="70" r="5" className="fill-primary/60" />
					<path
						d="M84 92l10-12 8 8 10-14 8 18H84z"
						className="fill-primary/40"
					/>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5} delay={0.3}>
					<Breathe duration={2.8} min={0.6}>
						<circle cx="150" cy="112" r="14" className="fill-primary" />
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={50} y={44} r={5} duration={3} />
			<Spark x={196} y={60} r={4.5} duration={2.8} delay={0.5} />
		</ArtSvg>
	);
}

export function CertificateTextArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Write the certificate text" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6}>
					<rect
						x="52"
						y="34"
						width="136"
						height="112"
						rx="12"
						className="fill-card stroke-primary/45"
						strokeWidth="2.5"
					/>
					<rect
						x="52"
						y="34"
						width="136"
						height="30"
						rx="12"
						className="fill-primary/10"
					/>
					<Breathe duration={2.8} min={0.6}>
						<circle cx="120" cy="49" r="10" className="fill-primary" />
					</Breathe>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<DrawPath d="M72 86h96" fill="none" />
						<DrawPath d="M72 102h96" fill="none" />
						<DrawPath d="M72 118h60" fill="none" />
					</g>
				</Floaty>
			</motion.g>

			<Spark x={44} y={38} r={5} duration={3} />
			<Spark x={196} y={126} r={4.5} duration={3.2} delay={0.6} />
		</ArtSvg>
	);
}

export function CertificateSignatureArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Sign it" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6}>
					<DrawPath
						d="M64 96c10-18 18-18 26-4 8 14 16 14 24-2 8-16 16-16 24 0 6 12 12 12 18 2"
						className="stroke-primary"
						strokeWidth="3.5"
						strokeLinecap="round"
						fill="none"
					/>
					<line
						x1="56"
						y1="112"
						x2="184"
						y2="112"
						className="stroke-muted-foreground/30"
						strokeWidth="2.5"
						strokeLinecap="round"
					/>
				</Floaty>
			</motion.g>

			<line
				x1="88"
				y1="132"
				x2="152"
				y2="132"
				className="stroke-muted-foreground/25"
				strokeWidth="3"
				strokeLinecap="round"
			/>

			<Spark x={50} y={70} r={5} duration={3} />
			<Spark x={190} y={90} r={4.5} duration={2.8} delay={0.5} />
		</ArtSvg>
	);
}

export function QuizArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Build your quiz" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6.5}>
					<rect
						x="60"
						y="40"
						width="108"
						height="120"
						rx="12"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<g>
						<rect
							x="74"
							y="60"
							width="14"
							height="14"
							rx="4"
							className="fill-primary/20 stroke-primary/50"
							strokeWidth="2"
						/>
						<DrawPath
							d="M77 67l3 3 5-6"
							className="stroke-primary"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
						<rect
							x="74"
							y="86"
							width="14"
							height="14"
							rx="4"
							className="fill-primary/20 stroke-primary/50"
							strokeWidth="2"
						/>
						<DrawPath
							d="M77 93l3 3 5-6"
							className="stroke-primary"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
						<rect
							x="74"
							y="112"
							width="14"
							height="14"
							rx="4"
							className="fill-muted/60 stroke-primary/35"
							strokeWidth="2"
						/>
					</g>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3.5"
						strokeLinecap="round"
					>
						<line x1="98" y1="67" x2="150" y2="67" />
						<line x1="98" y1="93" x2="150" y2="93" />
						<line x1="98" y1="119" x2="136" y2="119" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={5} delay={0.3}>
					<Breathe duration={3} min={0.65}>
						<circle
							cx="158"
							cy="126"
							r="18"
							className="fill-primary/15 stroke-primary"
							strokeWidth="2.5"
						/>
						<path
							d="M158 116l2.5 5 5.5.8-4 4 1 5.5-5-2.6-5 2.6 1-5.5-4-4 5.5-.8z"
							className="fill-primary"
						/>
					</Breathe>
				</Floaty>
			</motion.g>

			<Spark x={50} y={48} r={5} duration={3} />
			<Spark x={186} y={64} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function QuestionArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Add a question" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<path
						d="M60 44h120a12 12 0 0112 12v40a12 12 0 01-12 12H96l-20 18v-18H60a12 12 0 01-12-12V56a12 12 0 0112-12z"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
						strokeLinejoin="round"
					/>
					<Breathe duration={2.8} min={0.6}>
						<text
							x="120"
							y="90"
							textAnchor="middle"
							className="fill-primary text-[34px] font-bold"
						>
							?
						</text>
					</Breathe>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5} delay={0.3}>
					<g>
						<circle
							cx="78"
							cy="148"
							r="8"
							className="fill-primary/20 stroke-primary"
							strokeWidth="2.5"
						/>
						<Breathe duration={2.4} min={0.6}>
							<circle cx="78" cy="148" r="3.5" className="fill-primary" />
						</Breathe>
						<circle
							cx="78"
							cy="172"
							r="8"
							className="fill-muted/60 stroke-primary/40"
							strokeWidth="2.5"
						/>
					</g>
					<g
						className="stroke-muted-foreground/30"
						strokeWidth="3.5"
						strokeLinecap="round"
					>
						<line x1="94" y1="148" x2="164" y2="148" />
						<line x1="94" y1="172" x2="148" y2="172" />
					</g>
				</Floaty>
			</motion.g>

			<Spark x={182} y={54} r={5} duration={3} />
			<Spark x={188} y={150} r={4.5} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function DiscussionArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Discussions" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={5} duration={6}>
					<rect
						x="48"
						y="52"
						width="144"
						height="32"
						rx="8"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
					/>
					<circle
						cx="64"
						cy="68"
						r="9"
						className="fill-primary/20 stroke-primary/40"
						strokeWidth="1.5"
					/>
					<line
						x1="80"
						y1="62"
						x2="164"
						y2="62"
						className="stroke-muted-foreground/50"
						strokeWidth="3"
						strokeLinecap="round"
					/>
					<line
						x1="80"
						y1="72"
						x2="136"
						y2="72"
						className="stroke-muted-foreground/25"
						strokeWidth="3"
						strokeLinecap="round"
					/>
					<rect
						x="170"
						y="60"
						width="14"
						height="16"
						rx="4"
						className="fill-primary/15 stroke-primary/40"
						strokeWidth="1.5"
					/>
					<text
						x="177"
						y="73"
						textAnchor="middle"
						className="fill-primary text-[9px] font-bold"
					>
						12
					</text>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={4} duration={5} delay={0.15}>
					<rect
						x="48"
						y="96"
						width="144"
						height="28"
						rx="8"
						className="fill-card stroke-primary/30"
						strokeWidth="2"
					/>
					<circle
						cx="64"
						cy="110"
						r="7"
						className="fill-primary/15 stroke-primary/30"
						strokeWidth="1.5"
					/>
					<line
						x1="78"
						y1="105"
						x2="158"
						y2="105"
						className="stroke-muted-foreground/40"
						strokeWidth="3"
						strokeLinecap="round"
					/>
					<line
						x1="78"
						y1="114"
						x2="130"
						y2="114"
						className="stroke-muted-foreground/20"
						strokeWidth="3"
						strokeLinecap="round"
					/>
					<rect
						x="170"
						y="104"
						width="14"
						height="14"
						rx="4"
						className="fill-muted/60 stroke-primary/25"
						strokeWidth="1.5"
					/>
					<text
						x="177"
						y="116"
						textAnchor="middle"
						className="fill-muted-foreground/60 text-[8px] font-semibold"
					>
						5
					</text>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={3} duration={4.5} delay={0.3}>
					<rect
						x="56"
						y="132"
						width="128"
						height="24"
						rx="8"
						className="fill-card stroke-primary/15"
						strokeWidth="2"
					/>
					<circle
						cx="70"
						cy="144"
						r="6"
						className="fill-primary/10 stroke-primary/20"
						strokeWidth="1.5"
					/>
					<line
						x1="82"
						y1="140"
						x2="152"
						y2="140"
						className="stroke-muted-foreground/25"
						strokeWidth="3"
						strokeLinecap="round"
					/>
				</Floaty>
			</motion.g>

			<Spark x={196} y={52} r={5} duration={3} />
			<Spark x={52} y={158} r={4} duration={2.8} delay={0.6} />
		</ArtSvg>
	);
}

export function ChatArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Chat" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<path
						d="M50 68h108a10 10 0 0110 10v34a10 10 0 01-10 10H90l-14 14v-14H50a10 10 0 01-10-10V78a10 10 0 0110-10z"
						className="fill-card stroke-primary/40"
						strokeWidth="2.5"
						strokeLinejoin="round"
					/>
					<g
						className="stroke-muted-foreground/35"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<line x1="68" y1="84" x2="132" y2="84" />
						<line x1="68" y1="94" x2="114" y2="94" />
						<line x1="68" y1="104" x2="144" y2="104" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Floaty amount={5} duration={5.5} delay={0.2}>
					<path
						d="M96 122h72a10 10 0 0010-10V80a10 10 0 00-10-10h-14v-8l-8 8H96a10 10 0 00-10 10v32a10 10 0 0010 10z"
						className="fill-primary/20 stroke-primary/50"
						strokeWidth="2.5"
						strokeLinejoin="round"
					/>
					<g
						className="stroke-primary/40"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<line x1="110" y1="88" x2="150" y2="88" />
						<line x1="110" y1="98" x2="144" y2="98" />
					</g>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<g className="fill-muted-foreground/50">
					<Breathe duration={1.6} min={0.3}>
						<circle cx="68" cy="148" r="3" />
					</Breathe>
					<Breathe duration={1.6} min={0.3} delay={0.2}>
						<circle cx="80" cy="148" r="3" />
					</Breathe>
					<Breathe duration={1.6} min={0.3} delay={0.4}>
						<circle cx="92" cy="148" r="3" />
					</Breathe>
				</g>
			</motion.g>

			<Spark x={186} y={64} r={5} duration={3} />
			<Spark x={46} y={156} r={4} duration={2.8} delay={0.5} />
		</ArtSvg>
	);
}

export function ReportArt({ className }: ArtProps) {
	return (
		<ArtSvg label="Reports" className={className}>
			<motion.g variants={popIn}>
				<Floaty amount={6} duration={6}>
					<path
						d="M120 42l-54 16v30c0 44 24 58 54 70 30-12 54-26 54-70V58z"
						className="fill-card stroke-primary/50"
						strokeWidth="2.5"
						strokeLinejoin="round"
					/>
					<path
						d="M108 74h-8v48"
						className="stroke-primary/40"
						strokeWidth="2.5"
						strokeLinecap="round"
					/>
					<path
						d="M108 74h26a2 2 0 012 2v18a2 2 0 01-2 2h-26"
						className="fill-primary/20 stroke-primary/50"
						strokeWidth="2"
						strokeLinejoin="round"
					/>
					<DrawPath
						d="M112 98l4 4 8-10"
						className="stroke-primary"
						strokeWidth="2.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						fill="none"
					/>
				</Floaty>
			</motion.g>

			<motion.g variants={popIn}>
				<Breathe duration={2.4} min={0.5}>
					<circle
						cx="160"
						cy="52"
						r="5"
						className="fill-primary/25 stroke-primary/40"
						strokeWidth="1.5"
					/>
					<circle cx="176" cy="64" r="4" className="fill-primary/20" />
					<circle cx="182" cy="80" r="3.5" className="fill-primary/15" />
				</Breathe>
			</motion.g>

			<Spark x={62} y={50} r={4.5} duration={3} />
			<Spark x={178} y={46} r={4} duration={2.8} delay={0.5} />
		</ArtSvg>
	);
}
