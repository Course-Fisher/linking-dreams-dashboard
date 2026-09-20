import { type AnyRouteMatch, Link, useMatches } from "@tanstack/react-router";
import { Fragment } from "react";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "#/components/ui/breadcrumb";

export type BreadcrumbValue =
	| string
	| string[]
	| ((match: AnyRouteMatch) => string | string[]);

type ResolvedBreadcrumbItem = {
	path: string;
	label: string;
};

const HeaderBreadCrumb = () => {
	const matches = useMatches();

	const resolved: ResolvedBreadcrumbItem[] = matches.flatMap((match) => {
		const staticData = match.staticData;
		if (!staticData?.breadcrumb) return [];

		const breadcrumbValue =
			typeof staticData.breadcrumb === "function"
				? staticData.breadcrumb(match)
				: staticData.breadcrumb;

		const items = Array.isArray(breadcrumbValue)
			? breadcrumbValue
			: [breadcrumbValue];

		return items.filter(Boolean).map((item) => ({
			label: item,
			path: match.pathname,
		}));
	});

	const breadcrumbs = resolved.filter(
		(crumb, index) =>
			index === 0 ||
			crumb.label !== resolved[index - 1].label ||
			crumb.path !== resolved[index - 1].path,
	);

	if (breadcrumbs.length === 0) {
		return null;
	}

	return (
		<Breadcrumb className="min-w-0">
			<BreadcrumbList className="min-w-0 flex-nowrap">
				{breadcrumbs.map((crumb, index) => {
					const isLast = index === breadcrumbs.length - 1;

					return (
						<Fragment key={`${crumb.path}:${crumb.label}`}>
							<BreadcrumbItem className={isLast ? "min-w-0" : "hidden md:flex"}>
								{isLast ? (
									<BreadcrumbPage className="block min-w-0 truncate">
										{crumb.label}
									</BreadcrumbPage>
								) : (
									<BreadcrumbLink asChild>
										<Link to={crumb.path}>{crumb.label}</Link>
									</BreadcrumbLink>
								)}
							</BreadcrumbItem>
							{!isLast && <BreadcrumbSeparator className="hidden md:block" />}
						</Fragment>
					);
				})}
			</BreadcrumbList>
		</Breadcrumb>
	);
};
export default HeaderBreadCrumb;
