import { useMemo } from "react";
import type { IForumPost, IForumPostNode } from "../types";
import { ForumPostItem } from "./forum-post-item";

export function buildPostTree(posts: IForumPost[]): IForumPostNode[] {
	const byParent = new Map<number | null, IForumPostNode[]>();
	const nodes = posts.map<IForumPostNode>((post) => ({
		...post,
		children: [],
	}));
	const byId = new Map(nodes.map((node) => [node.id, node] as const));

	for (const node of nodes) {
		const parentKey =
			node.parentId !== null && byId.has(node.parentId) ? node.parentId : null;
		const siblings = byParent.get(parentKey) ?? [];
		siblings.push(node);
		byParent.set(parentKey, siblings);
	}

	for (const node of nodes) {
		node.children = byParent.get(node.id) ?? [];
	}

	return byParent.get(null) ?? [];
}

interface PostBranchProps {
	courseId: string;
	threadId: string;
	threadAuthorId?: string;
	canManage: boolean;
	isLocked: boolean;
	currentUserId?: string;
	replyingToId: number | null;
	onReplyTo: (post: IForumPost | null) => void;
}

export function ForumPostTree({
	posts,
	...rest
}: PostBranchProps & { posts: IForumPost[] }) {
	const tree = useMemo(() => buildPostTree(posts), [posts]);

	return (
		<ul className="flex flex-col gap-3">
			{tree.map((node) => (
				<PostBranch key={node.id} node={node} {...rest} />
			))}
		</ul>
	);
}

function PostBranch({
	node,
	...rest
}: PostBranchProps & { node: IForumPostNode }) {
	return (
		<li>
			<ForumPostItem post={node} {...rest} />
			{node.children.length > 0 && (
				<ul className="mt-3 flex flex-col gap-3 border-l pl-4">
					{node.children.map((child) => (
						<PostBranch key={child.id} node={child} {...rest} />
					))}
				</ul>
			)}
		</li>
	);
}
