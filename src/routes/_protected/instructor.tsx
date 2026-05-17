import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import HeaderBreadCrumb from "#/components/header-breadcrumb";
import InstructorSidebar from "#/components/instructor-sidebar";
import { NotificationBell } from "#/components/notification-bell";
import { Separator } from "#/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "#/components/ui/sidebar";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import { getSession } from "#/lib/auth.functions";

export const Route = createFileRoute("/_protected/instructor")({
  beforeLoad: async () => {
    const session = await getSession();

    if (session?.user.role !== "instructor") {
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
  useNotificationsStream();

  return (
    <SidebarProvider>
      <InstructorSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <HeaderBreadCrumb />
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell userRole="instructor" />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
