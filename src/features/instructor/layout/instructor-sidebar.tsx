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
  GroupIcon,
  LibraryIcon,
  ReceiptIcon,
  UserCircleIcon,
} from "lucide-react";
import { NavSecondary } from "#/layout/nav-secondary";

const data = {
  profile: [
    {
      title: "Profile",
      url: "/instructor/profile",
      icon: <UserCircleIcon />,
    },
  ],
  financial: [
    {
      title: "Transactions",
      url: "/instructor/transactions",
      icon: <ReceiptIcon />,
    },
  ],
  students: [
    {
      title: "Students",
      url: "/instructor/students",
      icon: <GroupIcon />,
    },
  ],
  courses: [
    {
      title: "Courses",
      url: "/instructor/courses",
      icon: <LibraryIcon />,
    },
  ],
};

const InstructorSidebar = ({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: IUser }) => {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/instructor">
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
        <NavSecondary items={data.courses} title="Courses Management" />
        <NavSecondary items={data.profile} title="Profile Management" />
        {/* <NavSecondary items={data.students} title="Students Management" /> */}
        {/* <NavSecondary items={data.financial} title="Financial" /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
};

export default InstructorSidebar;
