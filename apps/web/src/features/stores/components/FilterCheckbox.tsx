import { formatCount } from "@/lib/format";

interface FilterCheckboxProps {
  label: string;
  count?: number;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function FilterCheckbox({ label, count, checked, onChange }: FilterCheckboxProps) {
  return (
    <label className="flex min-h-8 cursor-pointer items-center gap-3 underline-offset-4 hover:underline">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && <span className="text-sm text-muted">{formatCount(count)}</span>}
    </label>
  );
}
