// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExpandableRichText, isLongRichText } from "./expandable-content";

const longHtml = `<p>${"word ".repeat(80)}</p>`;

describe("isLongRichText", () => {
	it("treats short text as short", () => {
		expect(isLongRichText("<p>Hello</p>")).toBe(false);
		expect(isLongRichText(null)).toBe(false);
	});

	it("flags long text and long lists", () => {
		expect(isLongRichText(longHtml)).toBe(true);
		expect(isLongRichText("<ul><li>a</li><li>b</li><li>c</li><li>d</li><li>e</li></ul>")).toBe(true);
	});
});

describe("ExpandableRichText", () => {
	afterEach(cleanup);

	it("shows no toggle for a short description", () => {
		render(<ExpandableRichText html="<p>Short</p>" />);

		expect(screen.queryByRole("button")).toBeNull();
	});

	it("toggles a long description between collapsed and expanded", () => {
		render(<ExpandableRichText html={longHtml} />);

		const toggle = screen.getByRole("button", { name: "Show more" });
		expect(toggle.getAttribute("aria-expanded")).toBe("false");

		fireEvent.click(toggle);

		const less = screen.getByRole("button", { name: "Show less" });
		expect(less.getAttribute("aria-expanded")).toBe("true");
	});

	it("renders nothing without a description", () => {
		const { container } = render(<ExpandableRichText html="" />);

		expect(container.firstChild).toBeNull();
	});
});
