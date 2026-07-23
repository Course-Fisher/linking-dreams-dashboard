import { useEffect, useMemo, useState } from "react";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { fromMinor, sanitizeAmount, toInputValue, toMinor } from "./money";

export function usePriceSplit(
	modules: ICourseModule[],
	coursePrice: string | number | null,
) {
	const targetMinor = toMinor(coursePrice);
	const [prices, setPrices] = useState<Record<string, string>>({});

	const serverPrices = modules.map((m) => `${m.id}:${m.price ?? ""}`).join("|");
	// biome-ignore lint/correctness/useExhaustiveDependencies: `serverPrices` is the serialized identity of `modules`; depending on the array re-seeds every render and discards in-progress edits.
	useEffect(() => {
		setPrices(Object.fromEntries(modules.map((m) => [m.id, m.price ?? "0"])));
	}, [serverPrices]);

	const allocatedMinor = useMemo(
		() => modules.reduce((sum, m) => sum + toMinor(prices[m.id] ?? "0"), 0),
		[modules, prices],
	);

	const diffMinor = allocatedMinor - targetMinor;

	function setPrice(moduleId: string, raw: string) {
		setPrices((prev) => ({ ...prev, [moduleId]: sanitizeAmount(raw) }));
	}

	function distributeEvenly() {
		if (!modules.length || targetMinor <= 0) return;
		const base = Math.floor(targetMinor / modules.length);
		let remainder = targetMinor - base * modules.length;
		setPrices(
			Object.fromEntries(
				modules.map((m) => {
					const extra = remainder > 0 ? 1 : 0;
					remainder -= extra;
					return [m.id, toInputValue(base + extra)];
				}),
			),
		);
	}

	function absorbRemainder(moduleId: string) {
		const nextMinor = Math.max(0, toMinor(prices[moduleId] ?? "0") - diffMinor);
		setPrices((prev) => ({ ...prev, [moduleId]: toInputValue(nextMinor) }));
	}

	return {
		prices,
		targetMinor,
		allocatedMinor,
		diffMinor,
		isBalanced: diffMinor === 0,
		hasTarget: targetMinor > 0,
		setPrice,
		distributeEvenly,
		absorbRemainder,
		toPayload: () =>
			modules.map((m) => ({
				moduleId: Number(m.id),
				price: fromMinor(toMinor(prices[m.id] ?? "0")),
			})),
	};
}
