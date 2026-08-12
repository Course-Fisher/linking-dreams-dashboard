import type { ComponentProps } from "react";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "#/components/ui/drawer";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";
import { useIsMobile } from "#/hooks/use-mobile";

export function ResponsiveSheet(props: ComponentProps<typeof Sheet>) {
	const isMobile = useIsMobile();
	const Root = isMobile ? Drawer : Sheet;
	return <Root {...props} />;
}

export const ResponsiveSheetTrigger = SheetTrigger;

export function ResponsiveSheetContent(props: ComponentProps<typeof SheetContent>) {
	const isMobile = useIsMobile();
	if (isMobile) return <DrawerContent {...props} />;
	return <SheetContent {...props} />;
}

export function ResponsiveSheetHeader(props: ComponentProps<typeof SheetHeader>) {
	const isMobile = useIsMobile();
	const Comp = isMobile ? DrawerHeader : SheetHeader;
	return <Comp {...props} />;
}

export function ResponsiveSheetTitle(props: ComponentProps<typeof SheetTitle>) {
	const isMobile = useIsMobile();
	const Comp = isMobile ? DrawerTitle : SheetTitle;
	return <Comp {...props} />;
}

export function ResponsiveSheetDescription(
	props: ComponentProps<typeof SheetDescription>,
) {
	const isMobile = useIsMobile();
	const Comp = isMobile ? DrawerDescription : SheetDescription;
	return <Comp {...props} />;
}
