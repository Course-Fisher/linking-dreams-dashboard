import { motion, useReducedMotion } from "motion/react";
import {
	Breathe,
	DrawPath,
	drawIn,
	Floaty,
	popIn,
	stagger,
	usePointerParallax,
} from "#/components/shared/motion-svg";
import { cn } from "#/lib/utils";

/**
 * Editorial ambient graphic for the auth brand panel. Unlike the app's
 * theme-token line-art (which adapts to light/dark), this piece is painted in
 * the panel's fixed palette — deep teal `#0f2b30`, accent `#4fb8b2`, light
 * `#f3faf5` — so it belongs to the marketing surface, not the dashboard.
 *
 * It is purely decorative (`aria-hidden`) and anchored bottom-right so it sits
 * behind the headline/quote without competing with them.
 *
 * Powered by `motion` (framer-motion): the composition *draws itself on* in a
 * staggered sequence, then settles into gentle idle loops — orbit rotation, a
 * bobbing book/tiles/coin, and a breathing glow. The three depth layers drift
 * with the pointer (`usePointerParallax`) to give the flat art a sense of
 * parallax. All of it is disabled under `prefers-reduced-motion`.
 *
 * Composition varies by `variant`:
 * - "signup": a glowing "knowledge core" (open book) on slow orbit rings,
 *   floating course tiles, a rising earnings arc with a coin — the visual
 *   promise of "teach → grow → get paid".
 * - "login": an unlocking padlock core, a resume/play tile and a students-
 *   online tile, and a streak arc with a clock — "pick up where you left
 *   off". Shares the ambient orbit rings + constellation sparks so both
 *   scenes still belong to the same brand system.
 */

const ACCENT = "#4fb8b2";
const LIGHT = "#f3faf5";
const CENTER = "248px 230px";

export function AuthBrandGraphic({
	className,
	variant = "signup",
}: {
	className?: string;
	variant?: "signup" | "login";
}) {
	const reduce = useReducedMotion();
	// Three depth planes: the further back, the less it reacts to the pointer.
	const far = usePointerParallax(6);
	const mid = usePointerParallax(14);
	const near = usePointerParallax(24);

	return (
		<motion.svg
			viewBox="0 0 420 520"
			fill="none"
			aria-hidden="true"
			preserveAspectRatio="xMidYMid slice"
			className={cn("pointer-events-none select-none", className)}
			variants={stagger(0.09, 0.15)}
			initial={reduce ? "shown" : "hidden"}
			animate="shown"
		>
			<title>Linking Dreams</title>

			<defs>
				<radialGradient id="auth-core-glow" cx="50%" cy="50%" r="50%">
					<stop offset="0%" stopColor={ACCENT} stopOpacity="0.55" />
					<stop offset="55%" stopColor={ACCENT} stopOpacity="0.12" />
					<stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
				</radialGradient>
				<linearGradient id="auth-arc" x1="0" y1="1" x2="1" y2="0">
					<stop offset="0%" stopColor={ACCENT} stopOpacity="0.15" />
					<stop offset="100%" stopColor={ACCENT} stopOpacity="0.9" />
				</linearGradient>
			</defs>

			{/* ---- FAR plane: ambient glow + orbit rings ---- */}
			<motion.g style={far}>
				<Breathe duration={7} min={0.65}>
					<circle cx="248" cy="230" r="190" fill="url(#auth-core-glow)" />
				</Breathe>

				{/* orbit rings — slow forward rotation */}
				<motion.g
					style={{ transformOrigin: CENTER }}
					animate={reduce ? undefined : { rotate: 360 }}
					transition={
						reduce
							? undefined
							: { duration: 60, repeat: Infinity, ease: "linear" }
					}
					stroke={ACCENT}
					fill="none"
				>
					{/* self-driven: the rotating parent breaks variant propagation */}
					<motion.ellipse
						variants={drawIn}
						initial={reduce ? "shown" : "hidden"}
						animate="shown"
						cx="248"
						cy="230"
						rx="168"
						ry="150"
						strokeOpacity="0.16"
						strokeWidth="1.5"
						strokeDasharray="2 10"
					/>
					<motion.ellipse
						variants={popIn}
						initial={reduce ? "shown" : "hidden"}
						animate="shown"
						cx="248"
						cy="230"
						rx="120"
						ry="108"
						strokeOpacity="0.22"
						strokeWidth="1.5"
					/>
				</motion.g>

				{/* counter-rotating inner ring with orbiting nodes */}
				<motion.g
					style={{ transformOrigin: CENTER }}
					animate={reduce ? undefined : { rotate: -360 }}
					transition={
						reduce
							? undefined
							: { duration: 44, repeat: Infinity, ease: "linear" }
					}
				>
					<ellipse
						cx="248"
						cy="230"
						rx="78"
						ry="70"
						stroke={ACCENT}
						strokeOpacity="0.3"
						strokeWidth="1.5"
						fill="none"
					/>
					<circle cx="326" cy="230" r="4" fill={ACCENT} />
					<circle cx="170" cy="230" r="3" fill={LIGHT} fillOpacity="0.7" />
					<circle cx="248" cy="160" r="2.5" fill={ACCENT} fillOpacity="0.8" />
				</motion.g>
			</motion.g>

			{/* ---- MID plane: floating tiles + core, scene differs by variant ---- */}
			<motion.g style={mid}>
				<motion.g variants={popIn}>
					<Floaty amount={7} duration={7}>
						<g transform="rotate(-9 108 150)">
							<rect
								x="72"
								y="120"
								width="72"
								height="58"
								rx="10"
								fill={LIGHT}
								fillOpacity="0.06"
								stroke={ACCENT}
								strokeOpacity="0.4"
								strokeWidth="1.5"
							/>
							{variant === "login" ? (
								<>
									{/* resume / play */}
									<circle cx="97" cy="145" r="13" fill={ACCENT} fillOpacity="0.55" />
									<path d="M92 138l11 7-11 7z" fill={LIGHT} />
								</>
							) : (
								<>
									{/* checklist */}
									<rect x="84" y="132" width="26" height="26" rx="6" fill={ACCENT} fillOpacity="0.55" />
									<path d="M89 145l4 4 8-9" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
								</>
							)}
							<line x1="84" y1="166" x2="132" y2="166" stroke={LIGHT} strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
						</g>
					</Floaty>
				</motion.g>

				<motion.g variants={popIn}>
					<Floaty amount={9} duration={8} delay={0.8}>
						<g transform="rotate(8 330 320)">
							<rect
								x="294"
								y="292"
								width="78"
								height="60"
								rx="10"
								fill={LIGHT}
								fillOpacity="0.06"
								stroke={ACCENT}
								strokeOpacity="0.4"
								strokeWidth="1.5"
							/>
							{variant === "login" ? (
								<>
									{/* students online */}
									<circle cx="316" cy="314" r="9" fill={ACCENT} fillOpacity="0.6" />
									<circle cx="330" cy="314" r="9" fill={LIGHT} fillOpacity="0.25" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="1.5" />
									<circle cx="352" cy="309" r="3" fill={ACCENT} />
									<line x1="306" y1="338" x2="360" y2="338" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
								</>
							) : (
								<>
									<circle cx="314" cy="314" r="10" fill={ACCENT} fillOpacity="0.5" />
									<g stroke={LIGHT} strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round">
										<line x1="332" y1="309" x2="360" y2="309" />
										<line x1="332" y1="319" x2="352" y2="319" />
									</g>
									<line x1="306" y1="338" x2="360" y2="338" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
								</>
							)}
						</g>
					</Floaty>
				</motion.g>

				{variant === "login" ? (
					// core — an unlocking padlock, drawn on then floating
					<motion.g variants={popIn}>
						<Floaty amount={6} duration={6}>
							<DrawPath
								d="M220 224a28 28 0 0156 0v14h6a6 6 0 016 6v34a6 6 0 01-6 6h-68a6 6 0 01-6-6v-34a6 6 0 016-6h6z"
								fill="#0f2b30"
								stroke={ACCENT}
								strokeWidth="2"
								strokeLinejoin="round"
							/>
							<path
								d="M226 224a22 22 0 0144 0v14"
								stroke={ACCENT}
								strokeWidth="2"
								strokeOpacity="0.8"
								fill="none"
								strokeLinecap="round"
							/>
							<circle cx="248" cy="258" r="6" fill={ACCENT} />
							<path d="M248 264v8" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" />
							{/* welcome-back spark above the lock */}
							<Breathe duration={3} min={0.55}>
								<path
									d="M248 196l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z"
									fill={ACCENT}
								/>
							</Breathe>
						</Floaty>
					</motion.g>
				) : (
					// core — open book, drawn on then floating
					<motion.g variants={popIn}>
						<Floaty amount={6} duration={6}>
							<DrawPath
								d="M248 196c-14-10-34-12-52-8v72c18-4 38-2 52 8 14-10 34-12 52-8v-72c-18-4-38-2-52 8z"
								fill="#0f2b30"
								stroke={ACCENT}
								strokeWidth="2"
								strokeLinejoin="round"
							/>
							<path d="M248 196v72" stroke={ACCENT} strokeWidth="2" strokeOpacity="0.8" />
							<g stroke={ACCENT} strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round">
								<line x1="208" y1="210" x2="236" y2="206" />
								<line x1="208" y1="224" x2="236" y2="220" />
								<line x1="260" y1="206" x2="288" y2="210" />
								<line x1="260" y1="220" x2="288" y2="224" />
							</g>
							{/* rising spark from the book */}
							<Breathe duration={3} min={0.55}>
								<path
									d="M248 190l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z"
									fill={ACCENT}
								/>
							</Breathe>
						</Floaty>
					</motion.g>
				)}
			</motion.g>

			{/* ---- NEAR plane: progress arc, badge, constellation sparks ---- */}
			<motion.g style={near}>
				<DrawPath
					d="M80 430C150 430 176 360 236 350s96 6 148-40"
					stroke="url(#auth-arc)"
					strokeWidth="2.5"
					strokeLinecap="round"
					fill="none"
				/>
				<motion.g variants={popIn}>
					<Floaty amount={8} duration={5}>
						<circle cx="332" cy="312" r="15" fill={ACCENT} />
						<circle cx="332" cy="312" r="15" fill="none" stroke={LIGHT} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 4" />
						{variant === "login" ? (
							// clock — resuming a streak
							<path
								d="M332 304v9l6 4"
								stroke="#0f2b30"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								fill="none"
							/>
						) : (
							// coin — earnings
							<path
								d="M332 303v18M326 308h8a4 4 0 010 8h-5a4 4 0 000 8h8"
								stroke="#0f2b30"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								fill="none"
							/>
						)}
					</Floaty>
				</motion.g>

				{/* constellation sparks */}
				<Breathe duration={4} min={0.4}>
					<g fill={ACCENT}>
						<circle cx="96" cy="80" r="2.5" />
						<circle cx="360" cy="150" r="2" fillOpacity="0.7" />
						<circle cx="150" cy="360" r="2" fillOpacity="0.6" />
						<circle cx="300" cy="440" r="2.5" fillOpacity="0.5" />
					</g>
				</Breathe>
				<g fill={LIGHT} fillOpacity="0.5">
					<circle cx="130" cy="300" r="1.5" />
					<circle cx="360" cy="380" r="1.5" />
					<circle cx="200" cy="110" r="1.5" />
				</g>
			</motion.g>
		</motion.svg>
	);
}
