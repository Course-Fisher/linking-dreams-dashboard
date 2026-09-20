import { format, formatISO } from "date-fns";
import {
  CalendarIcon,
  ClockIcon,
  InfoIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";

import { AttachmentUpload } from "#/components/shared/attachment-upload";
import { Combobox } from "#/components/shared/combobox";
import { DatePicker } from "#/components/shared/date-picker";
import { Dropzone } from "#/components/shared/dropzone";
import { ImageFileUpload } from "#/components/shared/image-file-upload";
import { RichTextEditor } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { Calendar } from "#/components/ui/calendar";
import { Checkbox } from "#/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "#/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "#/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "#/components/ui/tooltip";
import { useCreateCategory } from "#/features/shared/categories/mutations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime } from "#/lib/date";
import { cn } from "#/lib/utils";
import { useFieldContext } from "./contexts";

function useInvalid(meta: { isTouched: boolean; isValid: boolean }) {
  return meta.isTouched && !meta.isValid;
}

interface BaseFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  className?: string;
}

interface TextFieldProps extends BaseFieldProps {
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  autoFocus?: boolean;
  disabled?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export function TextField({
  label,
  description,
  className,
  placeholder,
  type = "text",
  autoFocus,
  disabled,
  prefix,
  suffix,
}: TextFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  const input =
    prefix || suffix ? (
      <InputGroup>
        {prefix && (
          <InputGroupAddon>
            <InputGroupText>{prefix}</InputGroupText>
          </InputGroupAddon>
        )}
        <InputGroupInput
          id={field.name}
          name={field.name}
          type={type}
          value={field.state.value ?? ""}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-invalid={isInvalid}
        />
        {suffix && (
          <InputGroupAddon align="inline-end">
            <InputGroupText>{suffix}</InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>
    ) : (
      <Input
        id={field.name}
        name={field.name}
        type={type}
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={disabled}
        aria-invalid={isInvalid}
      />
    );

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      {input}
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface NumberFieldProps extends BaseFieldProps {
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export function NumberField({
  label,
  description,
  className,
  placeholder,
  min,
  max,
  step,
  disabled,
  prefix,
  suffix,
}: NumberFieldProps) {
  const field = useFieldContext<number | undefined>();
  const isInvalid = useInvalid(field.state.meta);

  const [draft, setDraft] = useState<string | null>(null);
  const committed = Number.isFinite(field.state.value)
    ? String(field.state.value)
    : "";

  const handleChange = (raw: string) => {
    setDraft(raw);
    if (raw.trim() === "") {
      field.handleChange(undefined);
      return;
    }
    const parsed = Number.parseFloat(raw);
    field.handleChange(Number.isNaN(parsed) ? undefined : parsed);
  };

  const commonProps = {
    id: field.name,
    name: field.name,
    type: "number",
    inputMode: "decimal" as const,
    value: draft ?? committed,
    min,
    max,
    step,
    placeholder,
    disabled,
    onBlur: () => {
      setDraft(null);
      field.handleBlur();
    },
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      handleChange(e.target.value),
    "aria-invalid": isInvalid,
    className:
      "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
  };

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      {prefix || suffix ? (
        <InputGroup>
          {prefix && (
            <InputGroupAddon>
              <InputGroupText>{prefix}</InputGroupText>
            </InputGroupAddon>
          )}
          <InputGroupInput {...commonProps} />
          {suffix && (
            <InputGroupAddon align="inline-end">
              <InputGroupText>{suffix}</InputGroupText>
            </InputGroupAddon>
          )}
        </InputGroup>
      ) : (
        <Input {...commonProps} />
      )}
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface TextareaFieldProps extends BaseFieldProps {
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}

export function TextareaField({
  label,
  description,
  className,
  placeholder,
  rows,
  disabled,
}: TextareaFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      <Textarea
        id={field.name}
        name={field.name}
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        aria-invalid={isInvalid}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface StringListFieldProps extends BaseFieldProps {
  placeholder?: string;
  addLabel?: string;
  disabled?: boolean;
  tooltip?: ReactNode;
}

export function StringListField({
  label,
  description,
  className,
  placeholder,
  addLabel = "Add item",
  disabled,
  tooltip,
}: StringListFieldProps) {
  const field = useFieldContext<string[]>();
  const isInvalid = useInvalid(field.state.meta);
  const items = field.state.value ?? [];

  function updateItem(index: number, value: string) {
    field.handleChange(items.map((item, i) => (i === index ? value : item)));
  }

  function removeItem(index: number) {
    field.handleChange(items.filter((_, i) => i !== index));
  }

  function addItem() {
    field.handleChange([...items, ""]);
  }

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && (
        <FieldLabel className="flex items-center gap-1.5">
          {label}
          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="size-3.5 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>{tooltip}</TooltipContent>
            </Tooltip>
          )}
        </FieldLabel>
      )}
      <div className="flex flex-col gap-2">
        {items.map((item, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: rows have no stable id, only reordered by index
          <div key={index} className="flex items-center gap-2">
            <Input
              value={item}
              onChange={(e) => updateItem(index, e.target.value)}
              onBlur={field.handleBlur}
              placeholder={placeholder}
              disabled={disabled}
              aria-invalid={isInvalid}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeItem(index)}
              disabled={disabled}
              aria-label="Remove item"
            >
              <XIcon className="size-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={addItem}
          disabled={disabled}
        >
          <PlusIcon className="size-4" />
          {addLabel}
        </Button>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface DateFieldProps extends BaseFieldProps {
  placeholder?: string;
  disabled?: boolean;
  disablePast?: boolean;
  disableFuture?: boolean;
  captionLayout?: "label" | "dropdown";
}

export function DateField({
  label,
  description,
  className,
  placeholder,
  disabled,
  disablePast,
  disableFuture,
  captionLayout = "dropdown",
}: DateFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      <DatePicker
        id={field.name}
        value={field.state.value}
        onChange={field.handleChange}
        placeholder={placeholder}
        disabled={disabled}
        disablePast={disablePast}
        disableFuture={disableFuture}
        aria-invalid={isInvalid}
        captionLayout={captionLayout}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface DateTimeFieldProps extends BaseFieldProps {
  placeholder?: string;
  disabled?: boolean;
  disablePast?: boolean;
  clearable?: boolean;
}

export function DateTimeField({
  label,
  description,
  className,
  placeholder = "Pick a date & time",
  disabled,
  disablePast,
  clearable,
}: DateTimeFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);
  const selected = field.state.value ? new Date(field.state.value) : undefined;
  const timeValue = selected ? format(selected, "HH:mm") : "";

  function commit(date: Date | undefined, time: string) {
    if (!date) {
      field.handleChange("");
      return;
    }
    const [hours, minutes] = (time || "09:00").split(":").map(Number);
    const next = new Date(date);
    next.setHours(hours, minutes, 0, 0);
    field.handleChange(formatISO(next));
  }

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={field.name}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={isInvalid}
            className="w-full justify-start font-normal"
          >
            <CalendarIcon />
            {selected ? formatDateTime(field.state.value) : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={(date) => commit(date, timeValue)}
            disabled={
              disablePast
                ? { before: new Date(new Date().setHours(0, 0, 0, 0)) }
                : undefined
            }
            className="p-3"
          />
          <div className="border-t bg-card p-3">
            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor={`${field.name}-time`}>Time</FieldLabel>
                {clearable && selected && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => field.handleChange("")}
                  >
                    Clear
                  </Button>
                )}
              </div>
              <InputGroup>
                <InputGroupInput
                  id={`${field.name}-time`}
                  type="time"
                  value={timeValue}
                  onChange={(e) =>
                    commit(selected ?? new Date(), e.target.value)
                  }
                  className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <ClockIcon className="text-muted-foreground" />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </div>
        </PopoverContent>
      </Popover>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface RichTextFieldProps extends BaseFieldProps {
  tooltip?: ReactNode;
  minHeightClassName?: string;
}

export function RichTextField({
  label,
  description,
  className,
  tooltip,
  minHeightClassName,
}: RichTextFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && (
        <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
          {label}
          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="size-3.5 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>{tooltip}</TooltipContent>
            </Tooltip>
          )}
        </FieldLabel>
      )}
      <RichTextEditor
        value={field.state.value ?? ""}
        onChange={field.handleChange}
        onBlur={field.handleBlur}
        minHeightClassName={minHeightClassName}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface SelectOption {
  label: ReactNode;
  value: string;
}

interface SelectFieldProps extends BaseFieldProps {
  placeholder?: string;
  options: SelectOption[];
  disabled?: boolean;
}

export function SelectField({
  label,
  description,
  className,
  placeholder,
  options,
  disabled,
}: SelectFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      <Select
        value={field.state.value?.toString() ?? ""}
        onValueChange={(val) => field.handleChange(val)}
        disabled={disabled}
      >
        <SelectTrigger
          id={field.name}
          aria-invalid={isInvalid}
          className="w-full"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface RadioOption {
  label: ReactNode;
  value: string;
  description?: ReactNode;
}

interface RadioGroupFieldProps extends BaseFieldProps {
  options: RadioOption[];
  disabled?: boolean;
  orientation?: "vertical" | "horizontal";
}

export function RadioGroupField({
  label,
  description,
  className,
  options,
  disabled,
  orientation = "vertical",
}: RadioGroupFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);
  const isHorizontal = orientation === "horizontal";

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <RadioGroup
        value={field.state.value ?? ""}
        onValueChange={(val) => field.handleChange(val)}
        disabled={disabled}
        aria-invalid={isInvalid}
        className={cn(
          isHorizontal && "grid gap-2 sm:auto-cols-fr sm:grid-flow-col"
        )}
      >
        {options.map((option) =>
          isHorizontal ? (
            <FieldLabel
              key={option.value}
              htmlFor={`${field.name}-${option.value}`}
              className="flex! w-full min-w-0 flex-row items-center gap-2 rounded-md border px-3 py-2"
            >
              <RadioGroupItem
                value={option.value}
                id={`${field.name}-${option.value}`}
              />
              <FieldContent className="flex-row items-center gap-1.5">
                <FieldTitle className="truncate">{option.label}</FieldTitle>
                {option.description && (
                  <FieldDescription>{option.description}</FieldDescription>
                )}
              </FieldContent>
            </FieldLabel>
          ) : (
            <FieldLabel
              key={option.value}
              htmlFor={`${field.name}-${option.value}`}
            >
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>{option.label}</FieldTitle>
                  {option.description && (
                    <FieldDescription>{option.description}</FieldDescription>
                  )}
                </FieldContent>
                <RadioGroupItem
                  value={option.value}
                  id={`${field.name}-${option.value}`}
                />
              </Field>
            </FieldLabel>
          )
        )}
      </RadioGroup>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface ComboboxFieldProps extends BaseFieldProps {
  items: { label: string; value: string }[];
  placeholder?: string;
  emptyText?: string;
  isLoading?: boolean;
}

export function ComboboxField({
  label,
  description,
  className,
  items,
  placeholder,
  emptyText,
  isLoading,
}: ComboboxFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <Combobox
        items={items}
        value={field.state.value}
        onSelect={(val) => field.handleChange(val)}
        placeholder={placeholder}
        emptyText={emptyText}
        isLoading={isLoading}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

type CategoryOption = { id: number; title: string; parentId?: number | null };

interface CategoryFieldProps extends BaseFieldProps {
  categories?: CategoryOption[];
}

const CREATE_CATEGORY_VALUE = "__create__";

export function CategoryField({
  label,
  description,
  className,
  categories = [],
}: CategoryFieldProps) {
  const field = useFieldContext<number | undefined>();
  const isInvalid = useInvalid(field.state.meta);

  const canCreate = useHasPermission("categories", "create");
  const createCategory = useCreateCategory();

  const byId = useMemo(() => {
    const map = new Map<number, CategoryOption>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const topLevel = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories],
  );

  const childrenByParent = useMemo(() => {
    const map = new Map<number, CategoryOption[]>();
    for (const c of categories) {
      if (!c.parentId) continue;
      const siblings = map.get(c.parentId) ?? [];
      siblings.push(c);
      map.set(c.parentId, siblings);
    }
    return map;
  }, [categories]);

  const selected = byId.get(field.state.value ?? -1) ?? null;
  const selectedParentId = selected
    ? (selected.parentId ?? selected.id)
    : undefined;

  const [pendingParentId, setPendingParentId] = useState<number | undefined>(
    undefined,
  );
  const parentId = pendingParentId ?? selectedParentId;
  const subcategories = parentId ? (childrenByParent.get(parentId) ?? []) : [];

  const [creating, setCreating] = useState<"category" | "subcategory" | null>(
    null,
  );
  const [newTitle, setNewTitle] = useState("");

  function handleCreate(parent: number | null) {
    const title = newTitle.trim();
    if (!title || createCategory.isPending) return;
    createCategory.mutate(
      { title, parentId: parent },
      {
        onSuccess: (category) => {
          if (parent) {
            setPendingParentId(parent);
          } else {
            setPendingParentId(category.id);
          }
          field.handleChange(category.id);
          setCreating(null);
          setNewTitle("");
        },
      },
    );
  }

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div className="grid gap-2 sm:grid-cols-2">
        <Select
          value={parentId ? String(parentId) : ""}
          onValueChange={(val) => {
            if (val === CREATE_CATEGORY_VALUE) {
              setCreating("category");
              return;
            }
            const id = Number(val);
            setPendingParentId(id);
            field.handleChange(id);
          }}
        >
          <SelectTrigger aria-invalid={isInvalid} className="w-full">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {topLevel.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.title}
                </SelectItem>
              ))}
              {canCreate && (
                <SelectItem value={CREATE_CATEGORY_VALUE}>
                  <PlusIcon className="size-3.5" />
                  Create new category…
                </SelectItem>
              )}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={
            selected && selected.parentId === parentId
              ? String(selected.id)
              : ""
          }
          onValueChange={(val) => {
            if (val === CREATE_CATEGORY_VALUE) {
              setCreating("subcategory");
              return;
            }
            field.handleChange(Number(val));
          }}
          disabled={!parentId}
        >
          <SelectTrigger aria-invalid={isInvalid} className="w-full">
            <SelectValue placeholder="Select a subcategory" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {subcategories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.title}
                </SelectItem>
              ))}
              {canCreate && parentId && (
                <SelectItem value={CREATE_CATEGORY_VALUE}>
                  <PlusIcon className="size-3.5" />
                  Create new subcategory…
                </SelectItem>
              )}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {creating && (
        <div className="flex items-center gap-2">
          <Input
            autoFocus
            placeholder={
              creating === "category" ? "New category name" : "New subcategory name"
            }
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCreate(creating === "subcategory" ? (parentId ?? null) : null);
              }
              if (e.key === "Escape") {
                setCreating(null);
                setNewTitle("");
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            disabled={!newTitle.trim() || createCategory.isPending}
            onClick={() =>
              handleCreate(creating === "subcategory" ? (parentId ?? null) : null)
            }
          >
            Add
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setCreating(null);
              setNewTitle("");
            }}
          >
            Cancel
          </Button>
        </div>
      )}

      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface SwitchFieldProps extends BaseFieldProps {
  title: ReactNode;
  disabled?: boolean;
}

export function SwitchField({
  title,
  description,
  className,
  disabled,
}: SwitchFieldProps) {
  const field = useFieldContext<boolean>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <FieldLabel htmlFor={field.name} className={className}>
      <Field orientation="horizontal" data-invalid={isInvalid}>
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          {description && <FieldDescription>{description}</FieldDescription>}
        </FieldContent>
        <Switch
          id={field.name}
          name={field.name}
          checked={field.state.value}
          onCheckedChange={(checked) => field.handleChange(checked)}
          disabled={disabled}
          aria-invalid={isInvalid}
        />
      </Field>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </FieldLabel>
  );
}

interface CheckboxFieldProps extends BaseFieldProps {
  title: ReactNode;
  disabled?: boolean;
}

export function CheckboxField({
  title,
  description,
  className,
  disabled,
}: CheckboxFieldProps) {
  const field = useFieldContext<boolean>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <FieldLabel htmlFor={field.name} className={className}>
      <Field orientation="horizontal" data-invalid={isInvalid}>
        <Checkbox
          id={field.name}
          name={field.name}
          checked={field.state.value}
          onCheckedChange={(checked) => field.handleChange(checked === true)}
          disabled={disabled}
          aria-invalid={isInvalid}
        />
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          {description && <FieldDescription>{description}</FieldDescription>}
        </FieldContent>
      </Field>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </FieldLabel>
  );
}

interface AttachmentImageFieldProps extends BaseFieldProps {
  folder?: string;
  scope?: "public" | "private" | "admin";
  accept?: string;
  uploadLabel?: string;
}

export function AttachmentImageField({
  label,
  description,
  className,
  folder,
  scope,
  accept,
  uploadLabel,
}: AttachmentImageFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <AttachmentUpload
        value={field.state.value}
        onChange={(url) => field.handleChange(url)}
        onRemove={() => field.handleChange("")}
        folder={folder}
        scope={scope}
        accept={accept}
        label={uploadLabel}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface FileFieldProps extends BaseFieldProps {
  accept?: string;
  maxSizeMb?: number;
  disabled?: boolean;
}

export function FileField({
  label,
  description,
  className,
  accept,
  maxSizeMb,
  disabled,
}: FileFieldProps) {
  const field = useFieldContext<File | null>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <Dropzone
        file={field.state.value ?? null}
        onSelect={(file) => field.handleChange(file)}
        accept={accept}
        maxSizeMb={maxSizeMb}
        disabled={disabled}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface ImageFileFieldProps extends BaseFieldProps {
  existingUrl?: string | null;
  accept?: string;
  maxSizeMb?: number;
  uploadLabel?: string;
}

export function ImageFileField({
  label,
  description,
  className,
  existingUrl,
  accept,
  maxSizeMb,
  uploadLabel,
}: ImageFileFieldProps) {
  const field = useFieldContext<File | null>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <ImageFileUpload
        value={field.state.value ?? null}
        existingUrl={existingUrl}
        onSelect={(file) => field.handleChange(file)}
        accept={accept}
        maxSizeMb={maxSizeMb}
        label={uploadLabel}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface MultiSelectOption {
  label: ReactNode;
  value: string;
}

interface MultiSelectFieldProps extends BaseFieldProps {
  options: readonly MultiSelectOption[];
  disabled?: boolean;
}

export function MultiSelectField({
  label,
  description,
  className,
  options,
  disabled,
}: MultiSelectFieldProps) {
  const field = useFieldContext<string[]>();
  const isInvalid = useInvalid(field.state.meta);

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      <ToggleGroup
        id={field.name}
        type="multiple"
        variant="outline"
        value={field.state.value ?? []}
        onValueChange={(next) => field.handleChange(next)}
        disabled={disabled}
        aria-invalid={isInvalid}
        className="w-full flex-wrap"
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

interface YesNoFieldProps extends BaseFieldProps {
  yesLabel?: string;
  noLabel?: string;
  disabled?: boolean;
}

export function YesNoField({
  label,
  description,
  className,
  yesLabel = "Yes",
  noLabel = "No",
  disabled,
}: YesNoFieldProps) {
  const field = useFieldContext<boolean | null>();
  const isInvalid = useInvalid(field.state.meta);
  const value = field.state.value;

  return (
    <Field data-invalid={isInvalid} className={className}>
      {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
      <ToggleGroup
        id={field.name}
        type="single"
        variant="outline"
        value={
          value === null || value === undefined ? "" : value ? "yes" : "no"
        }
        onValueChange={(next) =>
          field.handleChange(next === "" ? null : next === "yes")
        }
        disabled={disabled}
        aria-invalid={isInvalid}
      >
        <ToggleGroupItem value="yes" className="min-w-20">
          {yesLabel}
        </ToggleGroupItem>
        <ToggleGroupItem value="no" className="min-w-20">
          {noLabel}
        </ToggleGroupItem>
      </ToggleGroup>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}
