import { describe, expect, it } from "vitest";
import { entryUploads } from "./entry-uploads";

const base = { name: "BSc", documentType: "academics", metadata: {} };

describe("entryUploads", () => {
	it("saves a new degree with no attachment once", () => {
		expect(entryUploads(base, [], false)).toEqual([base]);
	});

	it("uploads one document per attached file", () => {
		const files = [new File(["a"], "a.pdf"), new File(["b"], "b.pdf")];
		expect(entryUploads(base, files, false)).toHaveLength(2);
	});

	it("adds nothing when editing without new files", () => {
		expect(entryUploads(base, [], true)).toEqual([]);
	});
});
