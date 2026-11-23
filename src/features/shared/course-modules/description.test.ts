import { describe, expect, it } from "vitest";
import { toEditorHtml } from "./description";

describe("toEditorHtml", () => {
	it("returns an empty string for empty values", () => {
		expect(toEditorHtml("")).toBe("");
		expect(toEditorHtml(null)).toBe("");
		expect(toEditorHtml(undefined)).toBe("");
	});

	it("keeps existing html untouched", () => {
		expect(toEditorHtml("<p>Hello <strong>there</strong></p>")).toBe(
			"<p>Hello <strong>there</strong></p>",
		);
	});

	it("turns blank-line separated text into paragraphs", () => {
		expect(toEditorHtml("First part\n\nSecond part")).toBe(
			"<p>First part</p><p>Second part</p>",
		);
	});

	it("keeps single line breaks inside a paragraph", () => {
		expect(toEditorHtml("Line one\nLine two")).toBe(
			"<p>Line one<br>Line two</p>",
		);
	});

	it("escapes text that only looks like markup", () => {
		expect(toEditorHtml("5 < 6 & 7 > 3")).toBe(
			"<p>5 &lt; 6 &amp; 7 &gt; 3</p>",
		);
	});
});
