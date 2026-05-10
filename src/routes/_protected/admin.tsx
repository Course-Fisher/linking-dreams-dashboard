import AdminSidebar from "#/components/admin-sidebar";
import HeaderBreadCrumb from "#/components/header-breadcrumb";
import { Separator } from "#/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "#/components/ui/sidebar";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getSession } from "../../lib/auth.functions";

export const Route = createFileRoute("/_protected/admin")({
  beforeLoad: async () => {
    const session = await getSession();

    if (session?.user.role !== "admin") {
      throw redirect({
        to: "/login",
      });
    }
  },
  component: RouteComponent,
  staticData: {
    breadcrumb: "Dashboard",
  },
});

function RouteComponent() {
  const { user } = Route.useRouteContext();

  return (
    <SidebarProvider>
      <AdminSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <HeaderBreadCrumb />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
