import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

interface SearchbarProps {
  className?: string;
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
}

export default function Searchbar({
  className,
  value,
  onChange,
  onSearch,
}: SearchbarProps) {
  return (
    <div className={cn("flex w-full min-w-0 h-10", className)}>
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSearch()}
        placeholder="Search..."
        className="h-full flex-1 min-w-0 rounded-r-none bg-primary-foreground"
      />
      <Button onClick={onSearch} className="h-full w-10 shrink-0 rounded-1-none px-0">
        <Search className="h-4 w-4" />
      </Button>
    </div>
  );
}
