import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorArt } from "#/components/shared/empty-state-art";
import { NotFoundView } from "#/components/shared/not-found";
import { Button } from "#/components/ui/button";
import { Toaster } from "#/components/ui/sonner";
import { TooltipProvider } from "#/components/ui/tooltip";
import { UI_PREFERENCES_INIT_SCRIPT as UI_INIT } from "#/features/shared/ui-preferences/apply";
import { UiPreferencesProvider } from "#/features/shared/ui-preferences/provider";
import {
	getDictionaryOptions,
	getInitialLocale,
	useTranslation,
} from "#/lib/i18n";
import { LocaleProvider } from "#/lib/i18n/provider";
import { ThemeProvider } from "@/components/theme-provider";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

export interface IUser {
	id: string;
	email: string;
	name: string;
	role: string;
	username?: string | null;
	displayUsername?: string | null;
	accountType?: string | null;
	image?: string | null;
}

interface MyRouterContext {
	queryClient: QueryClient;
	user?: IUser | null;
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`;

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Coursefisher",
			},
			{
				property: "og:image",
				content: "/logo512.png",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			{
				rel: "icon",
				href: "/favicon.svg",
				type: "image/svg+xml",
			},
			{
				rel: "alternate icon",
				href: "/favicon.ico",
				sizes: "48x48",
			},
			{
				rel: "apple-touch-icon",
				href: "/logo192.png",
			},
			{
				rel: "manifest",
				href: "/manifest.json",
			},
		],
	}),
	loader: async ({ context }) => {
		await context.queryClient
			.ensureQueryData(getDictionaryOptions(getInitialLocale()))
			.catch(() => undefined);
	},
	shellComponent: RootDocument,
	notFoundComponent: () => (
		<div className="flex min-h-svh items-center justify-center">
			<NotFoundView />
		</div>
	),
	errorComponent: RootErrorComponent,
});

function RootErrorComponent({
	error,
	reset,
}: {
	error?: Error;
	reset: () => void;
}) {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-svh items-center justify-center p-4">
			<EmptyState
				art={<ErrorArt />}
				title={error?.message || t("common.errorWithConnection")}
				action={
					<Button
						onClick={() => {
							reset();
							window.location.reload();
						}}
					>
						{t("common.retry")}
					</Button>
				}
			/>
		</div>
	);
}

function RootDocument() {
	const locale = getInitialLocale();

	return (
		<html lang={locale} suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: intentional inline theme init script */}
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: intentional inline appearance init script */}
				<script dangerouslySetInnerHTML={{ __html: UI_INIT }} />
				<HeadContent />
			</head>
			<body className="font-sans antialiased">
				<TooltipProvider>
					<ThemeProvider defaultTheme="system" storageKey="theme">
						<UiPreferencesProvider>
							<LocaleProvider>
								<Outlet />
							</LocaleProvider>
						</UiPreferencesProvider>
					</ThemeProvider>
				</TooltipProvider>
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
						TanStackQueryDevtools,
					]}
				/>
				<Toaster richColors />
				<Scripts />
			</body>
		</html>
	);
}
