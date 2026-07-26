import { Fragment, type ReactNode, useEffect } from "react";
import { useLocaleStore } from "./locale";

export function LocaleProvider({ children }: { children: ReactNode }) {
	const locale = useLocaleStore((state) => state.locale);

	useEffect(() => {
		document.documentElement.lang = locale;
	}, [locale]);

	return <Fragment key={locale}>{children}</Fragment>;
}
