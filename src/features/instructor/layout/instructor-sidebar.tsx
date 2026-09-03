"use client";

import { Link } from "@tanstack/react-router";
import {
	FingerprintIcon,
	KeyRoundIcon,
	SettingsIcon,
	UserCircleIcon,
} from "lucide-react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import { INSTRUCTOR_NAV } from "#/features/instructor/layout/nav-items";
import { BrandLogo } from "#/layout/brand-logo";
import { NavSecondary } from "#/layout/nav-secondary";
import { NavUser } from "#/layout/nav-user.tsx";
import type { IUser } from "#/routes/__root";

const InstructorSidebar = ({
	user,
	profileImage,
	isOnboarded,
	...props
}: React.ComponentProps<typeof Sidebar> & {
	user: IUser;
	profileImage?: string | null;
	isOnboarded: boolean;
}) => {
	return (
		<Sidebar variant="inset" collapsible="icon" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<Link to="/instructor">
								<BrandLogo />
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				{INSTRUCTOR_NAV.map((group) => (
					<NavSecondary
						key={group.titleKey}
						items={group.items}
						titleKey={group.titleKey}
						disabled={!isOnboarded}
					/>
				))}
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={user}
					image={profileImage}
					links={[
						{
							titleKey: "nav.profile",
							url: "/instructor/profile",
							icon: <UserCircleIcon />,
						},
						{
							titleKey: "nav.passkeys",
							url: "/instructor/passkeys",
							icon: <FingerprintIcon />,
						},
						{
							titleKey: "nav.changePassword",
							url: "/instructor/change-password",
							icon: <KeyRoundIcon />,
						},
						{
							titleKey: "nav.settings",
							url: "/instructor/settings",
							icon: <SettingsIcon />,
						},
					]}
				/>
			</SidebarFooter>
		</Sidebar>
	);
};

export default InstructorSidebar;
