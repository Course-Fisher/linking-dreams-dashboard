import type { FieldApi } from "@tanstack/react-form";
import type { ReactNode } from "react";

import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";

interface FormSelectFieldProps {
  field: FieldApi<any, any, any, any>;
  label: ReactNode;
  placeholder?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

export function FormSelectField({
  field,
  label,
  placeholder,
  onValueChange,
  children,
}: FormSelectFieldProps) {
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Select
        value={field.state.value?.toString() ?? ""}
        onValueChange={
          onValueChange ?? ((val) => field.handleChange(val as never))
        }
      >
        <SelectTrigger id={field.name} aria-invalid={isInvalid}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}
