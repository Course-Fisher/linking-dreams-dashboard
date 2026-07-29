import { ResourceScopeField } from "#/features/shared/organization/components/scope-fields";
import type { IResourceScope } from "../types";
import { useScopeOptions } from "../use-scope-options";

interface RoleScopeStepProps {
	resource: string;
	value: IResourceScope;
	restricted: boolean;
	onRestrictedChange: (restricted: boolean) => void;
	onChange: (scope: IResourceScope) => void;
}

export function RoleScopeStep(props: RoleScopeStepProps) {
	const options = useScopeOptions();

	return <ResourceScopeField {...props} options={options} />;
}
