import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function SessionsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No sessions</title>
			<rect
				x="34"
				y="30"
				width="132"
				height="94"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="34"
				y="30"
				width="132"
				height="26"
				rx="12"
				className="fill-primary/10"
			/>
			<g
				className="stroke-muted-foreground/35"
				strokeWidth="2"
				strokeLinecap="round"
			>
				<line x1="60" y1="24" x2="60" y2="40" />
				<line x1="140" y1="24" x2="140" y2="40" />
			</g>
			<g className="stroke-muted-foreground/30" strokeWidth="2">
				{[0, 1, 2].map((row) =>
					[0, 1, 2, 3].map((col) => (
						<rect
							key={`${row}-${col}`}
							x={54 + col * 26}
							y={70 + row * 16}
							width="14"
							height="9"
							rx="2"
							className="fill-card"
						/>
					)),
				)}
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="106" r="18" className="fill-primary" />
				<path
					d="M150 97v9l6 5"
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

export function SessionsLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading live classes</title>
			<rect
				x="34"
				y="30"
				width="132"
				height="94"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="34"
				y="30"
				width="132"
				height="26"
				rx="12"
				className="fill-primary/10"
			/>
			<g
				className="stroke-muted-foreground/35"
				strokeWidth="2"
				strokeLinecap="round"
			>
				<line x1="60" y1="24" x2="60" y2="40" />
				<line x1="140" y1="24" x2="140" y2="40" />
			</g>
			<g className="stroke-muted-foreground/30" strokeWidth="2">
				{[0, 1, 2].map((row) =>
					[0, 1, 2, 3].map((col) => (
						<rect
							key={`${row}-${col}`}
							x={54 + col * 26}
							y={70 + row * 16}
							width="14"
							height="9"
							rx="2"
							className="fill-card motion-safe:animate-pulse"
							style={{ animationDelay: `${(row * 4 + col) * 0.08}s` }}
						/>
					)),
				)}
			</g>
			<g className="origin-[150px_106px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="150"
					cy="106"
					r="18"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M150 88a18 18 0 0118 18"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function SessionsErrorArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Couldn't load live classes</title>
			<rect
				x="34"
				y="30"
				width="132"
				height="94"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="34"
				y="30"
				width="132"
				height="26"
				rx="12"
				className="fill-primary/10"
			/>
			<g
				className="stroke-muted-foreground/35"
				strokeWidth="2"
				strokeLinecap="round"
			>
				<line x1="60" y1="24" x2="60" y2="40" />
				<line x1="140" y1="24" x2="140" y2="40" />
			</g>
			<g className="stroke-muted-foreground/20" strokeWidth="2">
				{[0, 1, 2].map((row) =>
					[0, 1, 2, 3].map((col) => (
						<rect
							key={`${row}-${col}`}
							x={54 + col * 26}
							y={70 + row * 16}
							width="14"
							height="9"
							rx="2"
							className="fill-card"
						/>
					)),
				)}
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="106" r="18" className="fill-primary" />
				<line
					x1="150"
					y1="98"
					x2="150"
					y2="108"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.4"
					strokeLinecap="round"
				/>
				<circle cx="150" cy="114" r="1.8" className="fill-primary-foreground" />
			</g>
		</svg>
	);
}

export function CurriculumEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Empty curriculum</title>
			<rect
				x="24"
				y="18"
				width="152"
				height="114"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="2.5"
				strokeLinecap="round"
			>
				<line x1="44" y1="44" x2="56" y2="44" />
				<line x1="44" y1="72" x2="56" y2="72" />
			</g>
			<rect
				x="40"
				y="36"
				width="120"
				height="16"
				rx="5"
				className="fill-card stroke-muted-foreground/25"
				strokeWidth="1.5"
			/>
			<rect
				x="40"
				y="64"
				width="120"
				height="16"
				rx="5"
				className="fill-card stroke-muted-foreground/25"
				strokeWidth="1.5"
			/>
			<line
				x1="70"
				y1="44"
				x2="140"
				y2="44"
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<line
				x1="70"
				y1="72"
				x2="128"
				y2="72"
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<rect
				x="40"
				y="92"
				width="120"
				height="18"
				rx="6"
				className="fill-primary/5 stroke-primary/40"
				strokeWidth="2"
				strokeDasharray="5 5"
			/>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="152" cy="30" r="15" className="fill-primary" />
				<line
					x1="152"
					y1="24"
					x2="152"
					y2="36"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<line
					x1="146"
					y1="30"
					x2="158"
					y2="30"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function CoursesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No courses</title>
			<rect
				x="46"
				y="18"
				width="108"
				height="76"
				rx="10"
				className="fill-muted/30 stroke-muted-foreground/20"
				strokeWidth="2"
			/>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<rect
					x="32"
					y="34"
					width="108"
					height="76"
					rx="10"
					className="fill-card stroke-muted-foreground/25"
					strokeWidth="2"
				/>
				<rect
					x="32"
					y="34"
					width="108"
					height="24"
					rx="10"
					className="fill-primary/10"
				/>
				<g
					className="stroke-muted-foreground/35"
					strokeWidth="3"
					strokeLinecap="round"
				>
					<line x1="48" y1="76" x2="106" y2="76" />
					<line x1="48" y1="92" x2="88" y2="92" />
				</g>
				<circle cx="48" cy="46" r="4" className="fill-primary/60" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="156" cy="112" r="16" className="fill-primary" />
				<line
					x1="156"
					y1="105"
					x2="156"
					y2="119"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<line
					x1="149"
					y1="112"
					x2="163"
					y2="112"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function LessonsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No lessons</title>
			<rect
				x="30"
				y="30"
				width="140"
				height="90"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="30"
				y="30"
				width="140"
				height="26"
				rx="12"
				className="fill-primary/10"
			/>
			<circle cx="46" cy="43" r="3" className="fill-primary/50" />
			<circle cx="58" cy="43" r="3" className="fill-primary/30" />
			<circle
				cx="100"
				cy="86"
				r="22"
				className="fill-card stroke-primary/40"
				strokeWidth="2"
			/>
			<path
				d="M94 77l16 9-16 9z"
				className="fill-primary motion-safe:animate-pulse [animation-duration:2s]"
			/>
		</svg>
	);
}

export function AnnouncementsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No announcements</title>
			<path
				d="M50 62v26a8 8 0 008 8h6l6 20h10l-4-20h4l50 20V42l-50 20H58a8 8 0 00-8 8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<line
				x1="130"
				y1="42"
				x2="130"
				y2="96"
				className="stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-primary/40 motion-safe:animate-pulse [animation-duration:2.2s]"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<path d="M148 58a20 20 0 010 22" />
				<path d="M158 50a34 34 0 010 38" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="152" cy="34" r="14" className="fill-primary" />
				<circle cx="152" cy="30" r="2.2" className="fill-primary-foreground" />
				<line
					x1="152"
					y1="34"
					x2="152"
					y2="38"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function NotesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No notes</title>
			<path
				d="M42 26h94l22 22v76a6 6 0 01-6 6H42a6 6 0 01-6-6V32a6 6 0 016-6z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M136 26l22 22h-16a6 6 0 01-6-6V26z"
				className="fill-muted/60 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="56" y1="70" x2="128" y2="70" />
				<line x1="56" y1="88" x2="128" y2="88" />
				<line x1="56" y1="106" x2="100" y2="106" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<path
					d="M118 118l30-30 10 10-30 30-13 3z"
					className="fill-primary/10 stroke-primary/40"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<path d="M141 105l7 7" className="stroke-primary/40" strokeWidth="2" />
			</g>
		</svg>
	);
}

export function AnnouncementsLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading announcements</title>
			<path
				d="M50 62v26a8 8 0 008 8h6l6 20h10l-4-20h4l50 20V42l-50 20H58a8 8 0 00-8 8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<line
				x1="130"
				y1="42"
				x2="130"
				y2="96"
				className="stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g className="origin-[158px_34px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="158"
					cy="34"
					r="16"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M158 18a16 16 0 0116 16"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function NotesLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading notes</title>
			<path
				d="M42 26h94l22 22v76a6 6 0 01-6 6H42a6 6 0 01-6-6V32a6 6 0 016-6z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M136 26l22 22h-16a6 6 0 01-6-6V26z"
				className="fill-muted/60 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="56" y1="70" x2="128" y2="70" />
				<line x1="56" y1="88" x2="128" y2="88" />
				<line x1="56" y1="106" x2="100" y2="106" />
			</g>
			<g className="origin-[140px_112px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="140"
					cy="112"
					r="16"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M140 96a16 16 0 0116 16"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function QuizzesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No quizzes</title>
			<rect
				x="46"
				y="24"
				width="108"
				height="102"
				rx="10"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="78"
				y="16"
				width="44"
				height="16"
				rx="6"
				className="fill-card stroke-muted-foreground/30"
				strokeWidth="2"
			/>
			<g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
				<rect
					x="62"
					y="52"
					width="14"
					height="14"
					rx="4"
					className="fill-card stroke-muted-foreground/30"
				/>
				<path
					d="M65.5 59l3 3 6-6.5"
					className="stroke-primary"
					strokeWidth="2.2"
				/>
				<line
					x1="86"
					y1="59"
					x2="138"
					y2="59"
					className="stroke-muted-foreground/30"
					strokeWidth="3"
				/>

				<rect
					x="62"
					y="78"
					width="14"
					height="14"
					rx="4"
					className="fill-card stroke-muted-foreground/30"
				/>
				<path
					d="M65.5 85l3 3 6-6.5"
					className="stroke-primary"
					strokeWidth="2.2"
				/>
				<line
					x1="86"
					y1="85"
					x2="130"
					y2="85"
					className="stroke-muted-foreground/30"
					strokeWidth="3"
				/>

				<rect
					x="62"
					y="104"
					width="14"
					height="14"
					rx="4"
					className="fill-card stroke-muted-foreground/20"
					strokeDasharray="3 3"
				/>
				<line
					x1="86"
					y1="111"
					x2="120"
					y2="111"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="112" r="16" className="fill-primary" />
				<path
					d="M143 112.5l4.5 4.5 9-10"
					className="text-primary-foreground"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</g>
		</svg>
	);
}

export function QaEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No questions</title>
			<path
				d="M30 34a10 10 0 0110-10h70a10 10 0 0110 10v46a10 10 0 01-10 10H62l-18 16v-16H40a10 10 0 01-10-10z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="48" y1="46" x2="102" y2="46" />
				<line x1="48" y1="62" x2="86" y2="62" />
			</g>
			<path
				d="M96 78a9 9 0 019-9h48a9 9 0 019 9v30a9 9 0 01-9 9h-6v14l-16-14h-26a9 9 0 01-9-9z"
				className="fill-primary/10 stroke-primary/40"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g className="fill-primary motion-safe:animate-pulse [animation-duration:2s]">
				<circle cx="112" cy="94" r="3" />
				<circle cx="124" cy="94" r="3" />
				<circle cx="136" cy="94" r="3" />
			</g>
		</svg>
	);
}

export function QaLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading queries</title>
			<path
				d="M30 34a10 10 0 0110-10h70a10 10 0 0110 10v46a10 10 0 01-10 10H62l-18 16v-16H40a10 10 0 01-10-10z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="48" y1="46" x2="102" y2="46" />
				<line x1="48" y1="62" x2="86" y2="62" />
			</g>
			<path
				d="M96 78a9 9 0 019-9h48a9 9 0 019 9v30a9 9 0 01-9 9h-6v14l-16-14h-26a9 9 0 01-9-9z"
				className="fill-primary/10 stroke-primary/40"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<g className="origin-[136px_94px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="136"
					cy="94"
					r="12"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M136 82a12 12 0 0112 12"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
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
			<title>No progress yet</title>
			<rect
				x="34"
				y="30"
				width="132"
				height="94"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g className="fill-primary/15 stroke-primary/40" strokeWidth="2">
				<rect x="56" y="86" width="16" height="24" rx="2" />
				<rect x="84" y="70" width="16" height="40" rx="2" />
				<rect x="112" y="52" width="16" height="58" rx="2" />
			</g>
			<path
				d="M56 92l28-18 28-22"
				className="motion-safe:animate-pulse [animation-duration:2s]"
				stroke="currentColor"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<circle cx="140" cy="52" r="4" className="fill-primary" />
		</svg>
	);
}

export function ProgressLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading progress</title>
			<rect
				x="34"
				y="30"
				width="132"
				height="94"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g className="fill-primary/15 stroke-primary/40" strokeWidth="2">
				<rect
					x="56"
					y="86"
					width="16"
					height="24"
					rx="2"
					className="motion-safe:animate-pulse [animation-duration:1.6s]"
				/>
				<rect
					x="84"
					y="70"
					width="16"
					height="40"
					rx="2"
					className="motion-safe:animate-pulse [animation-delay:0.2s] [animation-duration:1.6s]"
				/>
				<rect
					x="112"
					y="52"
					width="16"
					height="58"
					rx="2"
					className="motion-safe:animate-pulse [animation-delay:0.4s] [animation-duration:1.6s]"
				/>
			</g>
			<g className="origin-[140px_52px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="140"
					cy="52"
					r="12"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M140 40a12 12 0 0112 12"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function EnrollmentsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No enrollments</title>
			<circle
				cx="72"
				cy="52"
				r="16"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<path
				d="M48 96c0-14 11-22 24-22s24 8 24 22"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<circle
				cx="112"
				cy="60"
				r="18"
				className="fill-card stroke-muted-foreground/30"
				strokeWidth="2"
			/>
			<path
				d="M84 108c0-16 12-26 28-26s28 10 28 26"
				className="fill-card stroke-muted-foreground/30"
				strokeWidth="2"
			/>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="40" r="15" className="fill-primary" />
				<line
					x1="150"
					y1="34"
					x2="150"
					y2="46"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<line
					x1="144"
					y1="40"
					x2="156"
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

export function ReviewsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No reviews</title>
			<rect
				x="34"
				y="30"
				width="132"
				height="90"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="54" y1="50" x2="118" y2="50" />
				<line x1="54" y1="64" x2="100" y2="64" />
			</g>
			<g className="fill-primary motion-safe:animate-pulse [animation-duration:2.2s]">
				<path d="M60 92l3.2 6.6 7.3 1-5.3 5.2 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.2 7.3-1z" />
				<path
					d="M85 88l3.6 7.4 8.2 1.2-6 5.8 1.4 8-7.2-3.8-7.2 3.8 1.4-8-6-5.8 8.2-1.2z"
					className="fill-primary"
				/>
				<path d="M110 92l3.2 6.6 7.3 1-5.3 5.2 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.2 7.3-1z" />
			</g>
		</svg>
	);
}

export function WishlistsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No wishlists</title>
			<path
				d="M100 118l-38-35c-11-10-11-27 0-37 10-9 25-9 34 1l4 5 4-5c9-10 24-10 34-1 11 10 11 27 0 37z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M100 118l-14-13c-4-4-4-10 0-14 4-3 9-3 12 0l2 2 2-2c3-3 8-3 12 0 4 4 4 10 0 14z"
				className="fill-primary/15 stroke-primary/40 motion-safe:animate-pulse [animation-duration:2.2s]"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function CertificatesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No certificates</title>
			<rect
				x="34"
				y="24"
				width="132"
				height="88"
				rx="10"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g
				className="stroke-muted-foreground/40"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="54" y1="46" x2="118" y2="46" />
				<line x1="54" y1="60" x2="100" y2="60" />
			</g>
			<circle
				cx="130"
				cy="80"
				r="16"
				className="fill-primary/10 stroke-primary/40"
				strokeWidth="2"
			/>
			<path
				d="M124 80l4 4 8-8"
				className="motion-safe:animate-pulse [animation-duration:2s]"
				stroke="currentColor"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M120 96l4 16 6-5 6 5 4-16"
				className="fill-primary/15 stroke-primary/40"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function CourseNotFoundArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Course not found</title>
			<rect
				x="28"
				y="26"
				width="128"
				height="98"
				rx="12"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="28"
				y="26"
				width="128"
				height="30"
				rx="12"
				className="fill-muted/60"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="46" y1="76" x2="120" y2="76" />
				<line x1="46" y1="94" x2="100" y2="94" />
				<line x1="46" y1="112" x2="86" y2="112" strokeDasharray="4 6" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle
					cx="138"
					cy="88"
					r="26"
					className="fill-card stroke-primary/40"
					strokeWidth="3"
				/>
				<line
					x1="157"
					y1="107"
					x2="172"
					y2="122"
					className="stroke-primary/40"
					strokeWidth="5"
					strokeLinecap="round"
				/>
				<path
					d="M131 81a7 7 0 1112 5c-2.4 2-5 3.4-5 7"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
					fill="none"
				/>
				<circle cx="138" cy="100" r="2" className="fill-primary" />
			</g>
		</svg>
	);
}

export function DescriptionEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No description</title>
			<rect
				x="46"
				y="20"
				width="108"
				height="110"
				rx="10"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<line
				x1="62"
				y1="42"
				x2="120"
				y2="42"
				className="stroke-muted-foreground/40"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<g
				className="stroke-muted-foreground/25"
				strokeWidth="3"
				strokeLinecap="round"
				strokeDasharray="4 6"
			>
				<line x1="62" y1="66" x2="138" y2="66" />
				<line x1="62" y1="84" x2="138" y2="84" />
				<line x1="62" y1="102" x2="108" y2="102" />
			</g>
			<g className="motion-safe:animate-pulse [animation-duration:2.2s]">
				<path
					d="M118 108l28-28 10 10-28 28-13 3z"
					className="fill-primary/15 stroke-primary/50"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<path d="M142 84l10 10" className="stroke-primary/50" strokeWidth="2" />
			</g>
		</svg>
	);
}

export function ResourcesEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No resources</title>
			<path
				d="M62 26h44l24 24v66a8 8 0 01-8 8H62a8 8 0 01-8-8V34a8 8 0 018-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<path
				d="M106 26v24h24"
				className="stroke-muted-foreground/25"
				strokeWidth="2"
				fill="none"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="70" y1="70" x2="118" y2="70" />
				<line x1="70" y1="84" x2="118" y2="84" />
				<line x1="70" y1="98" x2="100" y2="98" />
			</g>
			<g className="motion-safe:animate-pulse [animation-duration:2.4s]">
				<circle cx="132" cy="104" r="18" className="fill-primary" />
				<path
					d="M126 104a4 4 0 014-4h3M138 104a4 4 0 01-4 4h-3M129 104h6"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.2"
					strokeLinecap="round"
					fill="none"
				/>
			</g>
		</svg>
	);
}

export function ResourcesLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading resources</title>
			<path
				d="M62 26h44l24 24v66a8 8 0 01-8 8H62a8 8 0 01-8-8V34a8 8 0 018-8z"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<path
				d="M106 26v24h24"
				className="stroke-muted-foreground/25"
				strokeWidth="2"
				fill="none"
			/>
			<g
				className="stroke-muted-foreground/30"
				strokeWidth="3"
				strokeLinecap="round"
			>
				<line x1="70" y1="70" x2="118" y2="70" />
				<line x1="70" y1="84" x2="118" y2="84" />
				<line x1="70" y1="98" x2="100" y2="98" />
			</g>
			<g className="origin-[132px_104px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="132"
					cy="104"
					r="18"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M132 86a18 18 0 0118 18"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function AssignmentsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No assignments</title>
			<rect
				x="50"
				y="28"
				width="88"
				height="100"
				rx="10"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="76"
				y="20"
				width="36"
				height="16"
				rx="5"
				className="fill-primary/10 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g strokeLinecap="round">
				{[0, 1, 2, 3].map((row) => (
					<g key={row}>
						<rect
							x="64"
							y={54 + row * 18}
							width="10"
							height="10"
							rx="2.5"
							className="fill-card stroke-muted-foreground/35"
							strokeWidth="2"
						/>
						<line
							x1="82"
							y1={59 + row * 18}
							x2="122"
							y2={59 + row * 18}
							className="stroke-muted-foreground/30"
							strokeWidth="3"
							strokeLinecap="round"
						/>
					</g>
				))}
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="140" cy="112" r="18" className="fill-primary" />
				<path
					d="M132 112l5 5 11-11"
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

export function AssignmentsLoadingArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>Loading assignments</title>
			<rect
				x="50"
				y="28"
				width="88"
				height="100"
				rx="10"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="76"
				y="20"
				width="36"
				height="16"
				rx="5"
				className="fill-primary/10 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g strokeLinecap="round">
				{[0, 1, 2, 3].map((row) => (
					<g key={row}>
						<rect
							x="64"
							y={54 + row * 18}
							width="10"
							height="10"
							rx="2.5"
							className="fill-card stroke-muted-foreground/35"
							strokeWidth="2"
						/>
						<line
							x1="82"
							y1={59 + row * 18}
							x2="122"
							y2={59 + row * 18}
							className="stroke-muted-foreground/30"
							strokeWidth="3"
							strokeLinecap="round"
						/>
					</g>
				))}
			</g>
			<g className="origin-[140px_112px] motion-safe:animate-spin [animation-duration:1.2s]">
				<circle
					cx="140"
					cy="112"
					r="18"
					className="stroke-muted-foreground/20"
					strokeWidth="3"
				/>
				<path
					d="M140 94a18 18 0 0118 18"
					className="stroke-primary"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function PriceSplitEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No price settlement yet</title>
			<circle
				cx="92"
				cy="76"
				r="46"
				className="fill-muted/40 stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<g className="stroke-muted-foreground/30" strokeWidth="2">
				<path d="M92 30v46h46" fill="none" />
				<path d="M92 76L58 106" fill="none" />
				<path d="M92 76L60 50" fill="none" />
			</g>
			<path d="M92 30a46 46 0 0140 68l-40-22z" className="fill-primary/15" />
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="146" cy="112" r="18" className="fill-primary" />
				<path
					d="M140 112h12M146 106v12"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.4"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}

export function BundleEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No bundles yet</title>
			<g className="stroke-muted-foreground/25" strokeWidth="2">
				<rect
					x="34"
					y="52"
					width="52"
					height="40"
					rx="8"
					className="fill-muted/40"
				/>
				<rect
					x="98"
					y="52"
					width="52"
					height="40"
					rx="8"
					className="fill-muted/40"
				/>
			</g>
			<path
				d="M86 72h12"
				className="stroke-muted-foreground/30"
				strokeWidth="2"
				strokeDasharray="3 3"
			/>
			<g className="stroke-muted-foreground/30" strokeWidth="2.5">
				<line x1="52" y1="66" x2="68" y2="66" strokeLinecap="round" />
				<line x1="52" y1="78" x2="60" y2="78" strokeLinecap="round" />
				<line x1="116" y1="66" x2="132" y2="66" strokeLinecap="round" />
				<line x1="116" y1="78" x2="124" y2="78" strokeLinecap="round" />
			</g>
			<g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
				<circle cx="150" cy="100" r="18" className="fill-primary" />
				<path
					d="M144 100h12M150 94v12"
					stroke="currentColor"
					className="text-primary-foreground"
					strokeWidth="2.4"
					strokeLinecap="round"
				/>
			</g>
		</svg>
	);
}
