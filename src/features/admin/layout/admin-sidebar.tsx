"use client";

import { NavUser } from "#/layout/nav-user.tsx";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import type { IUser } from "#/routes/__root";
import { Link } from "@tanstack/react-router";
import {
  BookIcon,
  GraduationCapIcon,
  GroupIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  ReceiptIcon,
  StarIcon,
} from "lucide-react";
import { NavSecondary } from "#/layout/nav-secondary";

const data = {
  students: [
    {
      title: "Students",
      url: "/admin/students",
      icon: <GroupIcon />,
    },
    {
      title: "Wishlists",
      url: "/admin/students/wishlists",
      icon: <StarIcon />,
    },
  ],
  courses: [
    {
      title: "Courses",
      url: "/admin/courses",
      icon: <LibraryIcon />,
    },
  ],
  instructors: [
    {
      title: "Instructors",
      url: "/admin/instructors",
      icon: <GraduationCapIcon />,
    },
  ],
  content: [
    {
      title: "Home",
      url: "/admin",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Banners",
      url: "/admin/banners",
      icon: <LibraryIcon />,
    },
    {
      title: "Transactions",
      url: "/admin/transactions",
      icon: <ReceiptIcon />,
    },
  ],
};

const AdminSidebar = ({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: IUser }) => {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/admin">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <BookIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Linking Dreams</span>
                  <span className="truncate text-xs">
                    Nepal Leading Education Platform
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavSecondary items={data.content} title="Content Management" />
        <NavSecondary items={data.courses} title="Courses Management" />
        <NavSecondary items={data.instructors} title="Instructors Management" />
        <NavSecondary items={data.students} title="Students Management" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;
