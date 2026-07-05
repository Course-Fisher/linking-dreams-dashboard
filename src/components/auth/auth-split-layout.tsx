import { Link, useRouterState } from "@tanstack/react-router";
import { AuthBrandGraphic } from "#/components/auth/auth-brand-graphic";
import { cn } from "#/lib/utils";

const STATS = [
	{ value: "180+", label: "Instructors" },
	{ value: "12k+", label: "Students enrolled" },
	{ value: "2.4Cr+", label: "Paid to educators" },
];

// Distinct copy + graphic emphasis per auth page so signup/login don't feel
// like the same screen with a different form pasted in.
const BRAND_COPY = {
	signup: {
		overline: "Instructor access",
		headline: (
			<>
				Teach what you
				<br />
				love. Get paid
				<br />
				for it.
			</>
		),
		quote: "The platform paid for itself within my first cohort.",
		quoteBy: "Instructor, Web Development Bootcamp",
	},
	login: {
		overline: "Welcome back",
		headline: (
			<>
				Pick up right
				<br />
				where you
				<br />
				left off.
			</>
		),
		quote: "Logging back in takes ten seconds — my students never notice I was gone.",
		quoteBy: "Instructor, UI/UX Design Track",
	},
	onboarding: {
		overline: "Instructor onboarding",
		headline: (
			<>
				Your classroom
				<br />
				is almost
				<br />
				ready.
			</>
		),
		quote: "Submitting my profile took two minutes — I was teaching my first cohort that month.",
		quoteBy: "Instructor, Data Science Fundamentals",
	},
} as const;

type BrandVariant = keyof typeof BRAND_COPY;

// Editorial display font for headlines only — kept off the global
// font stack via an arbitrary Tailwind property instead of a
// dedicated CSS class, since the rest of the app uses Public Sans.
const DISPLAY_FONT = "[font-family:'Fraunces',ui-serif,Georgia,serif]";

const GRAIN_BG =
	"bg-[url('data:image/svg+xml,%3Csvg_xmlns=%27http://www.w3.org/2000/svg%27_width=%27160%27_height=%27160%27%3E%3Cfilter_id=%27n%27%3E%3CfeTurbulence_type=%27fractalNoise%27_baseFrequency=%270.85%27_numOctaves=%272%27_stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect_width=%27100%25%27_height=%27100%25%27_filter=%27url(%23n)%27_opacity=%270.5%27/%3E%3C/svg%3E')]";

export function AuthBrandPanel() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const variant: BrandVariant = pathname.startsWith("/login")
		? "login"
		: pathname.startsWith("/onboarding")
			? "onboarding"
			: "signup";
	const copy = BRAND_COPY[variant];

	return (
		<div className="relative hidden overflow-hidden border-[#4fb8b2] bg-[#0f2b30] text-[#f3faf5] lg:flex lg:w-[42%] lg:flex-col lg:justify-between lg:border-r-2 lg:p-12">
			{/* ambient editorial graphic — onboarding shares the signup scene
			 * (teach → grow → get paid), only the copy differs */}
			<AuthBrandGraphic
				variant={variant === "login" ? "login" : "signup"}
				className="absolute inset-y-0 right-0 h-full w-[92%] opacity-90"
			/>

			<div
				className={cn(
					GRAIN_BG,
					"pointer-events-none absolute inset-0 opacity-5 mix-blend-overlay",
				)}
			/>

			<Link to="/" className="relative z-10 inline-flex flex-col gap-1.5">
				<span className="text-sm font-semibold tracking-[0.04em]">
					Linking Dreams
				</span>
				<span className="h-px w-10 bg-[#4fb8b2]" />
			</Link>

			<div className="relative z-10 max-w-md">
				<span
					className={cn(
						DISPLAY_FONT,
						"block text-[5.5rem] leading-none text-[#4fb8b2] opacity-15",
					)}
					aria-hidden
				>
					&ldquo;
				</span>
				<span className="-mt-10 block text-xs font-semibold tracking-[0.24em] text-[#f3faf5]/55 uppercase">
					{copy.overline}
				</span>
				<p
					className={cn(
						DISPLAY_FONT,
						"mt-4 text-[2.6rem] leading-[1.08] font-medium tracking-[-0.01em]",
					)}
				>
					{copy.headline}
				</p>
				<p
					className={cn(
						DISPLAY_FONT,
						"mt-6 text-base leading-relaxed text-[#f3faf5]/70 italic",
					)}
				>
					&ldquo;{copy.quote}&rdquo;
				</p>
				<p className="mt-2 text-xs tracking-wide text-[#f3faf5]/45">
					— {copy.quoteBy}
				</p>
			</div>

			<div className="relative z-10 flex items-end gap-6">
				{STATS.map((stat, i) => (
					<div
						key={stat.label}
						className={i > 0 ? "border-l border-[#f3faf5]/20 pl-6" : undefined}
					>
						<div className={cn(DISPLAY_FONT, "text-2xl font-medium")}>
							{stat.value}
						</div>
						<div className="mt-1 text-[0.65rem] tracking-[0.1em] text-[#f3faf5]/50 uppercase">
							{stat.label}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

export function AuthFormPanel({
	children,
	contentClassName,
}: {
	children: React.ReactNode;
	/** Overrides the form column width (default `max-w-sm`). */
	contentClassName?: string;
}) {
	return (
		<div className="relative flex min-h-svh flex-1 flex-col overflow-hidden bg-background text-foreground">
			{/* teal glows echoing the brand panel — stronger in dark mode so
			 * the panel doesn't read as flat near-black, subtler in light
			 * mode so it stays a clean white form surface. */}
			<div
				className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-[#4fb8b2]/[0.08] blur-3xl dark:bg-[#4fb8b2]/20"
				aria-hidden
			/>
			<div
				className="pointer-events-none absolute -bottom-48 -left-24 h-72 w-72 rounded-full bg-[#4fb8b2]/[0.05] blur-3xl dark:bg-[#4fb8b2]/[0.12]"
				aria-hidden
			/>

			<div className="relative flex items-center gap-2 p-6 lg:hidden">
				<span className="text-sm font-semibold tracking-[0.04em]">
					Linking Dreams
				</span>
			</div>
			<div className="relative flex flex-1 items-center justify-center px-6 py-10">
				<div className={cn("w-full max-w-sm", contentClassName)}>{children}</div>
			</div>
		</div>
	);
}

export function AuthSplitLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<AuthFormPanel>{children}</AuthFormPanel>
		</div>
	);
}

export function AuthFormHeader({
	kicker,
	title,
	description,
}: {
	kicker: string;
	title: React.ReactNode;
	description: string;
}) {
	return (
		<div className="mb-8">
			<span className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
				{kicker}
			</span>
			<h1
				className={cn(
					DISPLAY_FONT,
					"mt-2 text-[1.85rem] leading-tight font-medium text-foreground",
				)}
			>
				{title}
			</h1>
			<p className="mt-2 text-sm text-muted-foreground">{description}</p>
		</div>
	);
}
