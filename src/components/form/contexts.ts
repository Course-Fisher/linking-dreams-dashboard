import { createFormHookContexts } from "@tanstack/react-form";

/**
 * Shared field/form contexts for the app-wide TanStack Form abstraction.
 * Consumed by the field components in `./fields` and the `useAppForm` hook
 * created in `./index`.
 */
export const { fieldContext, formContext, useFieldContext, useFormContext } =
	createFormHookContexts();
