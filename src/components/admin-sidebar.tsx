"use client";

import { Link } from "@tanstack/react-router";
import {
	BookIcon,
	GraduationCapIcon,
	GroupIcon,
	LibraryIcon,
	ReceiptIcon,
	StarIcon,
} from "lucide-react";
import { NavUser } from "#/components/nav-user.tsx";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import { SidebarNotificationItem } from "#/features/common/components/sidebar-notification-item";
import type { IUser } from "#/routes/_protected";
import { NavSecondary } from "./nav-secondary";

const data = {
	financial: [
		{
			title: "Transactions",
			url: "/admin/transactions",
			icon: <ReceiptIcon />,
		},
	],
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
	website: [
		{
			title: "Banners",
			url: "/admin/banners",
			icon: <LibraryIcon />,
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
				<SidebarGroup>
					<SidebarGroupLabel>Students Management</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{data.students.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton asChild>
										<Link to={item.url}>
											{item.icon}
											<span>{item.title}</span>
										</Link>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
							<SidebarNotificationItem baseUrl="/admin/students/notifications" />
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
				<NavSecondary items={data.instructors} title="Instructors Management" />
				<NavSecondary items={data.website} title="Website Management" />
				<NavSecondary items={data.financial} title="Financial" />
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
};

export default AdminSidebar;
