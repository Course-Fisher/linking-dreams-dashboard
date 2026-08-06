import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "#/components/ui/tooltip";
import { PermissionMatrix } from "./permission-matrix";

afterEach(cleanup);

const wrapper = ({ children }: { children: React.ReactNode }) => (
	<TooltipProvider>{children}</TooltipProvider>
);

const GROUPS = [
	{ key: "learning", label: "Learning", resources: ["courses", "enrollments"] },
	{ key: "finance", label: "Finance", resources: ["transactions"] },
	{ key: "empty", label: "Empty", resources: [] },
];

const ACTIONS = {
	courses: ["create", "read", "update", "delete"],
	enrollments: ["read", "update"],
	transactions: ["read"],
};

function setup(value: Record<string, string[]> = {}) {
	const onChange = vi.fn();
	render(
		<PermissionMatrix
			groups={GROUPS}
			value={value}
			onChange={onChange}
			resourceActions={ACTIONS}
			scopeAwareResources={["courses", "enrollments", "transactions"]}
		/>,
		{ wrapper },
	);
	return { onChange };
}

describe("PermissionMatrix", () => {
	it("renders one section per populated group and skips empty ones", () => {
		setup();
		expect(screen.getByText("Learning")).toBeTruthy();
		expect(screen.getByText("Finance")).toBeTruthy();
		expect(screen.queryByText("Empty")).toBeNull();
	});

	it("labels actions the way an admin reads them, not the API's vocabulary", () => {
		setup();
		expect(screen.getByText("View")).toBeTruthy();
		expect(screen.getByText("Edit")).toBeTruthy();
		expect(screen.queryByText("read")).toBeNull();
	});

	it("only offers actions the resource actually supports", () => {
		setup();
		expect(screen.queryByLabelText("delete transactions")).toBeNull();
		expect(screen.getByLabelText("read transactions")).toBeTruthy();
	});

	it("sends the API's own action names when a cell is ticked", () => {
		const { onChange } = setup();
		fireEvent.click(screen.getByLabelText("read courses"));
		expect(onChange).toHaveBeenCalledWith({ courses: ["read"] });
	});

	it("a column toggle only touches resources supporting that action", () => {
		const { onChange } = setup();
		fireEvent.click(screen.getByLabelText("Select delete for every module"));
		expect(onChange).toHaveBeenCalledWith({ courses: ["delete"] });
	});

	it("a group toggle stays inside its group", () => {
		const { onChange } = setup();
		fireEvent.click(
			screen.getByLabelText("Select every permission in Finance"),
		);
		expect(onChange).toHaveBeenCalledWith({ transactions: ["read"] });
	});

	it("preserves grants for resources it doesn't render", () => {
		const { onChange } = setup({ settings: ["read"] });
		fireEvent.click(screen.getByLabelText("Select every permission"));
		expect(onChange.mock.calls[0][0].settings).toEqual(["read"]);
	});

	it("flags platform-wide modules only once the role is narrowed", () => {
		const onChange = vi.fn();
		const { rerender } = render(
			<PermissionMatrix
				groups={[{ key: "admin", label: "Admin", resources: ["settings"] }]}
				value={{}}
				onChange={onChange}
				resourceActions={{ settings: ["read"] }}
				scopeAwareResources={["courses"]}
				isNarrowed={false}
			/>,
			{ wrapper },
		);
		expect(screen.queryByLabelText("Platform-wide")).toBeNull();

		rerender(
			<PermissionMatrix
				groups={[{ key: "admin", label: "Admin", resources: ["settings"] }]}
				value={{}}
				onChange={onChange}
				resourceActions={{ settings: ["read"] }}
				scopeAwareResources={["courses"]}
				isNarrowed
			/>,
		);
		expect(screen.getByLabelText("Platform-wide")).toBeTruthy();
	});

	it("explains itself when the organization grants nothing", () => {
		render(<PermissionMatrix groups={[]} value={{}} onChange={vi.fn()} />, {
			wrapper,
		});
		expect(within(document.body).getByText("No resources")).toBeTruthy();
	});
});
