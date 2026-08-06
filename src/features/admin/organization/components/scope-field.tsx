import { ResourceScopeField } from "#/features/shared/organization/components/scope-fields";
import type { IResourceScope } from "#/features/shared/organization/types";
import { useScopeOptions } from "../use-scope-options";

interface ScopeFieldProps {
	resource: string;
	value: IResourceScope;
	restricted: boolean;
	onRestrictedChange: (restricted: boolean) => void;
	onChange: (scope: IResourceScope) => void;
}

export function ScopeField(props: ScopeFieldProps) {
	const options = useScopeOptions();
	return <ResourceScopeField {...props} options={options} />;
}
