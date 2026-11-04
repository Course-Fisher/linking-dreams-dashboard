import { beforeEach, describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatRelativeTime } from "#/lib/date";
import { formatMoney, formatNumber, formatPercent } from "#/lib/format";
import { resolveMessage, translate } from "#/lib/i18n";
import { normalizeLocale, useLocaleStore } from "#/lib/i18n/locale";
import { fallbackMessages } from "#/lib/i18n/messages.generated";

describe("normalizeLocale", () => {
	it("accepts the supported locales", () => {
		expect(normalizeLocale("en")).toBe("en");
		expect(normalizeLocale("ne")).toBe("ne");
	});

	it("takes the primary subtag from a regional tag", () => {
		expect(normalizeLocale("ne-NP")).toBe("ne");
		expect(normalizeLocale("en_US")).toBe("en");
		expect(normalizeLocale("NE")).toBe("ne");
	});

	it("falls back to English for anything unsupported", () => {
		for (const input of ["hi", "fr-FR", "", "  ", null, undefined, "🙂"]) {
			expect(normalizeLocale(input)).toBe("en");
		}
	});
});

describe("translate", () => {
	it("returns the bundled English string", () => {
		expect(translate("nav.dashboard")).toBe("Dashboard");
	});

	it("fills interpolation slots", () => {
		expect(
			translate("auth.forgot.sentDescription", { email: "a@b.com" }),
		).toContain("a@b.com");
	});

	it("leaves an unknown placeholder visible rather than blanking it", () => {
		expect(translate("auth.forgot.sentDescription", { wrong: "x" })).toContain(
			"{email}",
		);
	});
});

describe("resolveMessage", () => {
	it("prefers the server dictionary over bundled English", () => {
		expect(
			resolveMessage({ "nav.dashboard": "ड्यासबोर्ड" }, "nav.dashboard"),
		).toBe("ड्यासबोर्ड");
	});

	it("falls back to bundled English for a key the server hasn't got", () => {
		expect(resolveMessage({}, "nav.dashboard")).toBe("Dashboard");
		expect(resolveMessage(undefined, "nav.dashboard")).toBe("Dashboard");
	});

	it("interpolates into the server's copy, not just the fallback", () => {
		expect(
			resolveMessage(
				{ "auth.forgot.sentDescription": "{email} मा पठाइयो।" },
				"auth.forgot.sentDescription",
				{ email: "a@b.com" },
			),
		).toBe("a@b.com मा पठाइयो।");
	});
});

describe("catalog", () => {
	it("has no empty strings", () => {
		const blank = Object.entries(fallbackMessages).filter(
			([, value]) => value.trim() === "",
		);
		expect(blank).toEqual([]);
	});

	it("only uses interpolation slots that look like identifiers", () => {
		for (const [key, value] of Object.entries(fallbackMessages)) {
			for (const match of value.matchAll(/\{([^}]*)\}/g)) {
				expect(match[1], `${key} has a malformed slot`).toMatch(/^\w+$/);
			}
		}
	});
});

describe("locale-aware formatting", () => {
	beforeEach(() => {
		useLocaleStore.setState({ locale: "en" });
	});

	it("groups numbers per locale", () => {
		expect(formatNumber(1234567)).toBe("1,234,567");
		useLocaleStore.setState({ locale: "ne" });
		expect(formatMoney(1234567)).toBe("NPR\u00a012,34,567");
	});

	it("keeps Latin digits in Nepali", () => {
		useLocaleStore.setState({ locale: "ne" });
		expect(formatNumber(2026)).not.toMatch(/[०-९]/);
	});

	it("renders percentages from whole numbers", () => {
		expect(formatPercent(82)).toBe("82%");
		expect(formatPercent(null)).toBe("-");
	});

	it("renders Nepali month names", () => {
		const date = "2026-07-17T15:21:00.000Z";
		expect(formatDate(date)).toContain("Jul");
		useLocaleStore.setState({ locale: "ne" });
		expect(formatDate(date)).toMatch(/[ऀ-ॿ]/);
	});

	it("treats missing dates as no value", () => {
		expect(formatDate(null)).toBe("-");
		expect(formatDateTime("")).toBe("-");
		expect(formatRelativeTime("not a date")).toBe("-");
	});

	it("picks the largest sensible relative unit", () => {
		const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
		expect(formatRelativeTime(twoDaysAgo)).toBe("2 days ago");

		const inThreeHours = new Date(Date.now() + 3 * 60 * 60 * 1000);
		expect(formatRelativeTime(inThreeHours)).toBe("in 3 hours");
	});

	it("truncates rather than rounds up", () => {
		const fortyFiveMinutesAgo = new Date(Date.now() - 45 * 60 * 1000);
		expect(formatRelativeTime(fortyFiveMinutesAgo)).toBe("45 minutes ago");
	});
});
