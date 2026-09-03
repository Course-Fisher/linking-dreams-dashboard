import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "#/components/shared/error-state";

class Boundary extends Component<
	{ children: ReactNode; text?: string; onReset: () => void },
	{ error: Error | null }
> {
	state: { error: Error | null } = { error: null };

	static getDerivedStateFromError(error: Error) {
		return { error };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		console.error("Section failed to render", error, info.componentStack);
	}

	reset = () => {
		this.props.onReset();
		this.setState({ error: null });
	};

	render() {
		if (this.state.error) {
			return <ErrorState text={this.props.text} reset={this.reset} />;
		}
		return this.props.children;
	}
}

export function SectionBoundary({
	children,
	text,
}: {
	children: ReactNode;
	text?: string;
}) {
	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<Boundary onReset={reset} text={text}>
					{children}
				</Boundary>
			)}
		</QueryErrorResetBoundary>
	);
}
