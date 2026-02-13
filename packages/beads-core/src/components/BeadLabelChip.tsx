import { X } from "lucide-react";
import { cn } from "../lib/utils";

export interface BeadLabelChipProps {
  label: string;
  onRemove?: () => void;
  className?: string;
}

export function BeadLabelChip({
  label,
  onRemove,
  className,
}: BeadLabelChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground",
        className,
      )}
    >
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="hover:bg-secondary-foreground/10 rounded-full p-0.5"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}
