import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import {
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";

export function StudentItemContent({
	name,
	email,
	image,
	avatarClassName = "size-7",
}: {
	name: string;
	email?: string | null;
	image?: string | null;
	avatarClassName?: string;
}) {
	return (
		<>
			<ItemMedia>
				<Avatar className={avatarClassName}>
					{image && <AvatarImage src={image} alt="" />}
					<AvatarFallback className="text-xs font-semibold uppercase">
						{name.charAt(0)}
					</AvatarFallback>
				</Avatar>
			</ItemMedia>
			<ItemContent className="min-w-0">
				<ItemTitle className="truncate text-sm font-medium">{name}</ItemTitle>
				{email && (
					<ItemDescription className="truncate text-xs">{email}</ItemDescription>
				)}
			</ItemContent>
		</>
	);
}
