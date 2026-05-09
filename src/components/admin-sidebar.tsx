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
  GraduationCapIcon,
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
      url: "/admin/students",
      icon: <GroupIcon />,
    },
    {
      title: "Wishlists",
      url: "/admin/students/wishlists",
      icon: <StarIcon />,
    },
    {
      title: "Notifications",
      url: "/admin/students/notifications",
      icon: <BellIcon />,
    },
  ],
  courses: [
    {
      title: "Courses",
      url: "/admin/courses",
      icon: <LibraryIcon />,
    },
    {
      title: "Reviews",
      url: "/admin/courses/reviews",
      icon: <ThumbsUpIcon />,
    },
    {
      title: "Enrollments",
      url: "/admin/courses/enrollments",
      icon: <MapIcon />,
    },
  ],
  instructors: [
    {
      title: "Instructors",
      url: "/admin/instructors",
      icon: <GraduationCapIcon />,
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
        <NavSecondary items={data.courses} title="Courses Management" />
        <NavSecondary items={data.students} title="Students Management" />
        <NavSecondary items={data.instructors} title="Instructors Management" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;
