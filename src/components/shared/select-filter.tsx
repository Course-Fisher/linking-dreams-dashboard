import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";

interface SelectFilterProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  items: { value: string; label: string }[];
}

export function SelectFilter({
  value,
  onValueChange,
  placeholder,
  className = "w-[180px]",
  items,
}: SelectFilterProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
