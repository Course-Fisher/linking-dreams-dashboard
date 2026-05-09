"use client";

import * as React from "react";

import { NavUser } from "#/components/nav-user.tsx";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import { Link } from "@tanstack/react-router";
import {
  BellIcon,
  BookIcon,
  GroupIcon,
  LibraryIcon,
  MapIcon,
  StarIcon,
  ThumbsUpIcon,
} from "lucide-react";
import { NavSecondary } from "./nav-secondary";
import type { IUser } from "#/routes/_protected";

const data = {
  user: {
    name: "Nabin Dhami",
    email: "nabin.dhami@example.com",
    avatar: "/logo192.png",
  },
  students: [
    {
      title: "Students",
      url: "/instructor/students",
      icon: <GroupIcon />,
    },
    {
      title: "Wishlists",
      url: "/instructor/students/wishlists",
      icon: <StarIcon />,
    },
    {
      title: "Notifications",
      url: "/instructor/students/notifications",
      icon: <BellIcon />,
    },
  ],
  courses: [
    {
      title: "Courses",
      url: "/instructor/courses",
      icon: <LibraryIcon />,
    },
    {
      title: "Reviews",
      url: "/instructor/courses/reviews",
      icon: <ThumbsUpIcon />,
    },
    {
      title: "Enrollments",
      url: "/instructor/courses/enrollments",
      icon: <MapIcon />,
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
        <NavSecondary items={data.students} title="Students Management" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
};

export default InstructorSidebar;
