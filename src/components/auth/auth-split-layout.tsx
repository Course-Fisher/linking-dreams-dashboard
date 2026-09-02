import { Link, useRouterState } from "@tanstack/react-router";
import { AuthBrandGraphic } from "#/components/auth/auth-brand-graphic";
import { cn } from "#/lib/utils";

const STATS = [
	{ value: "180+", label: "Instructors" },
	{ value: "12k+", label: "Students enrolled" },
	{ value: "2.4Cr+", label: "Paid to educators" },
];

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
	},
	login: {
		overline: "Good to see you",
		headline: (
			<>
				Pick up right
				<br />
				where you
				<br />
				left off.
			</>
		),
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
	},
	account: {
		overline: "Account access",
		headline: (
			<>
				We'll get you
				<br />
				back into your
				<br />
				classroom.
			</>
		),
	},
} as const;

type BrandVariant = keyof typeof BRAND_COPY;

const DISPLAY_FONT = "[font-family:'Fraunces',ui-serif,Georgia,serif]";

const ACCOUNT_ROUTES = [
	"/forgot-password",
	"/reset-password",
	"/verify-email",
	"/accept-invite",
];

const GRAIN_BG =
	"bg-[url('data:image/svg+xml,%3Csvg_xmlns=%27http://www.w3.org/2000/svg%27_width=%27160%27_height=%27160%27%3E%3Cfilter_id=%27n%27%3E%3CfeTurbulence_type=%27fractalNoise%27_baseFrequency=%270.85%27_numOctaves=%272%27_stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect_width=%27100%25%27_height=%27100%25%27_filter=%27url(%23n)%27_opacity=%270.5%27/%3E%3C/svg%3E')]";

export function AuthBrandPanel() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const variant: BrandVariant = pathname.startsWith("/login")
		? "login"
		: pathname.startsWith("/onboarding")
			? "onboarding"
			: ACCOUNT_ROUTES.some((route) => pathname.startsWith(route))
				? "account"
				: "signup";
	const copy = BRAND_COPY[variant];

	return (
		<div className="relative hidden overflow-hidden bg-[#16050c] text-[#fef6f9] lg:flex lg:w-[44%] lg:flex-col lg:justify-between lg:p-12">
			<AuthBrandGraphic className="absolute inset-y-0 right-0 h-full w-[92%]" />

			<div
				className={cn(
					GRAIN_BG,
					"pointer-events-none absolute inset-0 opacity-5 mix-blend-overlay",
				)}
			/>

			<Link to="/" className="relative z-10 inline-block">
				<img
					src="/logo.svg"
					alt="Coursefisher"
					width={132}
					height={50}
					className="h-10 w-auto"
				/>
			</Link>

			<div className="relative z-10 max-w-md">
				<span className="block text-xs font-bold tracking-[0.24em] text-[#d22c83] uppercase">
					{copy.overline}
				</span>
				<p
					className={cn(
						DISPLAY_FONT,
						"mt-3 text-[2.75rem] leading-[1.08] font-medium tracking-[-0.01em]",
					)}
				>
					{copy.headline}
				</p>
			</div>

			<div className="relative z-10 flex items-end gap-6">
				{STATS.map((stat, i) => (
					<div
						key={stat.label}
						className={i > 0 ? "border-l border-[#fef6f9]/15 pl-6" : undefined}
					>
						<div className={cn(DISPLAY_FONT, "text-xl font-medium")}>
							{stat.value}
						</div>
						<div className="mt-1 text-[0.65rem] tracking-[0.1em] text-[#fef6f9]/45 uppercase">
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
	contentClassName?: string;
}) {
	return (
		<div className="relative flex min-h-svh flex-1 flex-col overflow-y-auto bg-background text-foreground">
			<div
				className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
				aria-hidden
			>
				<div className="absolute -top-40 -right-40 h-96 w-96 transform-gpu rounded-full bg-primary/[0.06] blur-3xl dark:bg-primary/15" />
			</div>

			<div className="relative flex items-center gap-2 p-6 lg:hidden">
				<img
					src="/logo.svg"
					alt="Coursefisher"
					width={106}
					height={40}
					className="h-8 w-auto"
				/>
			</div>
			<div className="relative flex w-full flex-1 justify-center px-6 py-10">
				<div className={cn("my-auto w-full max-w-sm", contentClassName)}>
					{children}
				</div>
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
			<span className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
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
