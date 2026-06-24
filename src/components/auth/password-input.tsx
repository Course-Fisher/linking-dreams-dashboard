import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";

export function PasswordInput({
	className,
	inputClassName,
	toggleClassName,
	...props
}: React.ComponentProps<typeof InputGroupInput> & {
	inputClassName?: string;
	toggleClassName?: string;
}) {
	const [visible, setVisible] = useState(false);

	return (
		<InputGroup className={className}>
			<InputGroupInput
				type={visible ? "text" : "password"}
				className={inputClassName}
				{...props}
			/>
			<InputGroupAddon align="inline-end">
				<InputGroupButton
					type="button"
					size="icon-xs"
					className={toggleClassName}
					aria-label={visible ? "Hide password" : "Show password"}
					onClick={() => setVisible((prev) => !prev)}
				>
					{visible ? <EyeOffIcon /> : <EyeIcon />}
				</InputGroupButton>
			</InputGroupAddon>
		</InputGroup>
	);
}
