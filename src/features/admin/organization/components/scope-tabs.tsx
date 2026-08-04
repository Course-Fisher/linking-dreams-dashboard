import { useMemo } from "react";
import { Label } from "#/components/ui/label";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { EMPTY_SCOPE } from "#/features/shared/organization/components/scope-fields";
import { ScopePicker } from "#/features/shared/organization/components/scope-picker";
import type { IResourceScope } from "#/features/shared/organization/types";
import { useScopeOptions } from "../use-scope-options";

interface ScopeTabsProps {
	resources: string[];
	scopes: Record<string, IResourceScope>;
	restricted: Record<string, boolean>;
	onScopeChange: (resource: string, scope: IResourceScope) => void;
	onRestrictedChange: (resource: string, restricted: boolean) => void;
}

const DIMENSIONS = [
	{ id: "categoryIds" as const, label: "Category Access" },
	{ id: "courseIds" as const, label: "Course Access" },
	{ id: "instructorIds" as const, label: "Instructor Access" },
];

export function ScopeTabs({
	resources,
	scopes,
	restricted,
	onScopeChange,
	onRestrictedChange,
}: ScopeTabsProps) {
	const options = useScopeOptions();

	const dimensionOptions = useMemo(
		() => ({
			categoryIds: options.categories,
			courseIds: options.courses,
			instructorIds: options.instructors,
		}),
		[options],
	);

	return (
		<Tabs defaultValue="categoryIds">
			<TabsList>
				{DIMENSIONS.map((dim) => (
					<TabsTrigger key={dim.id} value={dim.id}>
						{dim.label}
					</TabsTrigger>
				))}
			</TabsList>

			{DIMENSIONS.map((dim) => {
				const pickerOptions = dimensionOptions[dim.id];
				return (
					<TabsContent key={dim.id} value={dim.id} className="pt-4">
						<div className="overflow-hidden rounded-lg border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className="w-32">Resource</TableHead>
										<TableHead>
											{dim.id === "categoryIds"
												? "Categories"
												: dim.id === "courseIds"
													? "Courses"
													: "Instructors"}
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{resources.map((resource) => {
										const scope = scopes[resource] ?? EMPTY_SCOPE;
										const isRestricted = !!restricted[resource];
										const dimValues = (scope[dim.id] ??
											[]) as (typeof pickerOptions extends Array<infer T>
											? T extends { value: infer V }
												? V
												: never
											: never)[];

										return (
											<TableRow key={resource}>
												<TableCell className="align-top font-medium capitalize">
													{resource.replace(/_/g, " ")}
												</TableCell>
												<TableCell>
													<div className="flex flex-col gap-3">
														<RadioGroup
															className="flex gap-4"
															value={isRestricted ? "selected" : "all"}
															onValueChange={(next) => {
																const isSelected = next === "selected";
																onRestrictedChange(resource, isSelected);
																if (!isSelected) {
																	onScopeChange(resource, EMPTY_SCOPE);
																}
															}}
														>
															<div className="flex items-center gap-2">
																<RadioGroupItem
																	value="all"
																	id={`${resource}-${dim.id}-all`}
																/>
																<Label
																	htmlFor={`${resource}-${dim.id}-all`}
																	className="text-sm font-normal"
																>
																	All
																</Label>
															</div>
															<div className="flex items-center gap-2">
																<RadioGroupItem
																	value="selected"
																	id={`${resource}-${dim.id}-selected`}
																/>
																<Label
																	htmlFor={`${resource}-${dim.id}-selected`}
																	className="text-sm font-normal"
																>
																	Selected only
																</Label>
															</div>
														</RadioGroup>

														{isRestricted ? (
															<ScopePicker
																label={
																	dim.id === "categoryIds"
																		? "Categories"
																		: dim.id === "courseIds"
																			? "Courses"
																			: "Instructors"
																}
																options={pickerOptions}
																value={dimValues}
																onChange={(next) =>
																	onScopeChange(resource, {
																		...scope,
																		[dim.id]: next,
																	})
																}
																emptyText={
																	dim.id === "categoryIds"
																		? "No categories"
																		: dim.id === "courseIds"
																			? "No courses"
																			: "No instructors"
																}
																isLoading={options.isLoading}
															/>
														) : (
															<p className="text-sm text-muted-foreground">
																Reaches everything. Pick "Selected only" to
																narrow.
															</p>
														)}
													</div>
												</TableCell>
											</TableRow>
										);
									})}
								</TableBody>
							</Table>
						</div>
					</TabsContent>
				);
			})}
		</Tabs>
	);
}
