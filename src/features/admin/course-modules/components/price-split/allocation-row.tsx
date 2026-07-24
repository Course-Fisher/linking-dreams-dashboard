import { SplitIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "#/components/ui/input-group";
import { Item, ItemContent, ItemTitle } from "#/components/ui/item";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { formatMoney } from "#/lib/format";
import { fromMinor, percentOfTarget, toMinor } from "./money";

export function AllocationRow({
	title,
	value,
	targetMinor,
	diffMinor,
	onChange,
	onAbsorbRemainder,
}: {
	title: string;
	value: string;
	targetMinor: number;
	diffMinor: number;
	onChange: (raw: string) => void;
	onAbsorbRemainder: () => void;
}) {
	const minor = toMinor(value);
	const isBalanced = diffMinor === 0;

	return (
		<Item variant="outline" size="sm">
			<ItemContent>
				<ItemTitle className="w-full justify-between gap-2">
					<span className="truncate font-normal">{title}</span>
					<Badge variant="neutral" className="tabular-nums">
						{percentOfTarget(minor, targetMinor)}%
					</Badge>
				</ItemTitle>
			</ItemContent>

			<InputGroup className="w-36 shrink-0">
				<InputGroupAddon>NPR</InputGroupAddon>
				<InputGroupInput
					inputMode="decimal"
					aria-label={`Price for ${title}`}
					className="text-right tabular-nums"
					value={value}
					onChange={(e) => onChange(e.target.value)}
				/>
			</InputGroup>

			<Tooltip>
				<TooltipTrigger asChild>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Give the remaining balance to ${title}`}
						disabled={isBalanced}
						onClick={onAbsorbRemainder}
					>
						<SplitIcon />
					</Button>
				</TooltipTrigger>
				<TooltipContent>
					{diffMinor < 0
						? `Add the missing ${formatMoney(fromMinor(-diffMinor))} here`
						: `Take the extra ${formatMoney(fromMinor(diffMinor))} off here`}
				</TooltipContent>
			</Tooltip>
		</Item>
	);
}
