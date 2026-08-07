import { describe, expect, it } from "vitest";
import {
	DOCUMENT_ACCEPT,
	fileNameFromUrl,
	isImageUrl,
} from "./upload-file-types";

describe("DOCUMENT_ACCEPT", () => {
	it("offers the formats an instructor actually has", () => {
		for (const ext of [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv"]) {
			expect(DOCUMENT_ACCEPT).toContain(ext);
		}
		expect(DOCUMENT_ACCEPT).toContain("image/*");
	});

	it("offers nothing the backend would reject", () => {
		for (const ext of [".mp4", ".mov", ".zip", ".exe", ".mp3"]) {
			expect(DOCUMENT_ACCEPT).not.toContain(ext);
		}
	});
});

describe("isImageUrl", () => {
	it("recognises the image formats we accept", () => {
		expect(isImageUrl("https://res.cloudinary.com/x/photo.jpg")).toBe(true);
		expect(isImageUrl("https://res.cloudinary.com/x/scan.HEIC")).toBe(true);
		expect(isImageUrl("https://res.cloudinary.com/x/a.png?v=2")).toBe(true);
	});

	it("treats documents as non-images", () => {
		expect(isImageUrl("https://res.cloudinary.com/x/syllabus.pdf")).toBe(false);
		expect(isImageUrl("https://res.cloudinary.com/x/marks.xlsx")).toBe(false);
		expect(isImageUrl("https://res.cloudinary.com/x/notes.docx")).toBe(false);
	});

	it("is not fooled by an extension earlier in the path", () => {
		expect(isImageUrl("https://host/png/report.xlsx")).toBe(false);
	});
});

describe("fileNameFromUrl", () => {
	it("returns the last path segment, decoded", () => {
		expect(fileNameFromUrl("https://host/a/b/Week%201%20notes.docx")).toBe(
			"Week 1 notes.docx",
		);
	});

	it("ignores the query string", () => {
		expect(fileNameFromUrl("https://host/a/marks.xlsx?v=3")).toBe("marks.xlsx");
	});

	it("gives up rather than guessing", () => {
		expect(fileNameFromUrl("")).toBeUndefined();
		expect(fileNameFromUrl("https://host/")).toBeUndefined();
	});
});
