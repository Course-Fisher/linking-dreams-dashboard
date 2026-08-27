import type {
	ICourseModule,
	IModuleBundle,
} from "#/features/shared/course-modules/types";
import { isSlotType } from "#/features/shared/course-modules/types";
import { toMinor } from "./money";
import type { PriceSplitSegment } from "./price-split-donut";

export function buildPriceSegments(
	modules: ICourseModule[],
	bundles: IModuleBundle[],
): PriceSplitSegment[] {
	const ordered = [...bundles].sort((a, b) => a.order - b.order);
	const bundled = new Set(
		ordered.flatMap((bundle) => bundle.moduleIds.map(String)),
	);

	const bundleSegments = ordered.map((bundle, i) => ({
		id: `bundle-${bundle.id}`,
		label: bundle.title?.trim() || `Group ${i + 1}`,
		minor: toMinor(bundle.price),
	}));

	const loose = modules
		.filter((module) => !bundled.has(String(module.id)))
		.map((module) => ({
			id: module.id,
			label: module.title,
			minor: toMinor(module.price),
			isOffer: isSlotType(module.type),
		}));

	return [...bundleSegments, ...loose];
}
