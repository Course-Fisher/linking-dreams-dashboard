"use client";

import { Link } from "@tanstack/react-router";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import { menusForGroup } from "#/features/shared/organization/menus";
import { BrandLogo } from "#/layout/brand-logo";
import { NavSecondary } from "#/layout/nav-secondary";
import { NavUser } from "#/layout/nav-user.tsx";
import type { IUser } from "#/routes/__root";

const overview = menusForGroup("overview");
const catalog = menusForGroup("catalog");
const instructors = menusForGroup("instructors");
const students = menusForGroup("students");
const finance = menusForGroup("finance");
const marketing = menusForGroup("marketing");
const communication = menusForGroup("communication");
const administration = menusForGroup("administration");
const userLinks = menusForGroup("user");

const AdminSidebar = ({
	user,
	...props
}: React.ComponentProps<typeof Sidebar> & { user: IUser }) => {
	return (
		<Sidebar variant="inset" collapsible="icon" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<Link to="/admin">
								<BrandLogo />
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavSecondary items={overview} titleKey="nav.group.overview" />
				<NavSecondary items={catalog} titleKey="nav.group.catalog" />
				<NavSecondary items={instructors} titleKey="nav.group.instructors" />
				<NavSecondary items={students} titleKey="nav.group.students" />
				<NavSecondary items={finance} titleKey="nav.group.finance" />
				<NavSecondary items={marketing} titleKey="nav.group.marketing" />
				<NavSecondary
					items={communication}
					titleKey="nav.group.communication"
				/>
				<NavSecondary
					items={administration}
					titleKey="nav.group.administration"
				/>
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={user}
					image={user.image}
					loginPath="/admin/login"
					links={userLinks}
				/>
			</SidebarFooter>
		</Sidebar>
	);
};

export default AdminSidebar;
