import type { ReactNode } from "react";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import { TourOverlay } from "#/features/shared/tutorial";
import HeaderBreadCrumb from "#/layout/header-breadcrumb";
import { HeaderTools } from "#/layout/header-tools";

export function RoleShell({
	sidebar,
	userRole,
	children,
}: {
	sidebar: ReactNode;
	userRole: "admin" | "instructor";
	children: ReactNode;
}) {
	return (
		<SidebarProvider className="h-svh overflow-hidden">
			{sidebar}
			<SidebarInset className="min-h-0 overflow-hidden">
				<header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
					<div className="flex min-w-0 flex-1 items-center gap-2">
						<SidebarTrigger className="-ml-1 shrink-0" />
						<Separator
							orientation="vertical"
							className="mr-2 shrink-0 data-[orientation=vertical]:h-4"
						/>
						<HeaderBreadCrumb />
					</div>
					<HeaderTools userRole={userRole} />
				</header>
				<div className="app-content flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain *:h-full *:min-h-0">
					{children}
				</div>
			</SidebarInset>
			<TourOverlay />
		</SidebarProvider>
	);
}
