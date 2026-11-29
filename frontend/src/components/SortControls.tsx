import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowUp, ArrowUpDown, SlidersHorizontal } from "lucide-react";

type Direction = "asc" | "desc" | null;

function SortButton({ label, dir, onClick }:
  {
    label: string;
    dir: Direction;
    onClick: () => void
  }) {
  const Icon = dir === "asc" ? ArrowUp : dir === "desc" ? ArrowDown : ArrowUpDown;

  return (
    <Button variant={dir ? "default" : "outline"}
      size="sm"
      className="h-9 gap-1 px-3"
      onClick={onClick}>
      {label}
      <Icon className={cn("h-4 w-4", !dir && "opacity-50")} />
    </Button>
  );
  }
export default function SortControls({
  onSortChange,
}: {
  onSortChange: (
    nameSort: Direction,
    priceSort: Direction
  ) => void;
}) {
  const [nameSort, setNameSort] = useState<Direction>(null);
  const [priceSort, setPriceSort] = useState<Direction>(null);
  const [open, setOpen] = useState(false);
  const active = nameSort || priceSort;

  const cycleSort = (
    current: Direction,
    setSort: (val: Direction) => void,
    other: Direction,
    isName: boolean,
  ) => {
    const next = current === null ? "asc" : current === "asc" ? "desc" : null;
    setSort(next);
    onSortChange(isName ? next : other, isName ? other : next);
  };

  const buttons = (
    <>
      <SortButton label="Name"
        dir={nameSort}
        onClick={() => cycleSort(nameSort, setNameSort, priceSort, true)} />
      <SortButton label="Price"
          dir={priceSort}
          onClick={() => cycleSort(priceSort, setPriceSort, nameSort, false)} />
    </>
  );

  return (
    <>
      <Button variant={active ? "default" : "outline"}
        className="h-10 w-10 shrink-0 px-0 md:hidden"
        aria-label="Sort"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}>
        <SlidersHorizontal className = "h-4 w-4" />
      </Button>
      {open && <div className="order-last flex justify-end items-baseline w-full gap-2 md:hidden">
        {buttons}
        </div>
      }
    <div className="hidden md:flex gap-2 shrink-0">
      <Button
        variant="outline"
        className="h-10 w-1/2 justify-between"
        onClick={() => cycleSort(nameSort, setNameSort, priceSort, true)}
      >
        Name
        {nameSort === "asc" && <ArrowUp className="ml-2 h-4 w-4" />}
        {nameSort === "desc" && <ArrowDown className="ml-2 h-4 w-4" />}
        {nameSort === null && (
          <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground opacity-50" />
        )}
      </Button>

      <Button
        variant="outline"
        className="h-10 w-1/2 justify-between"
        onClick={() => cycleSort(priceSort, setPriceSort, nameSort, false)}
      >
        Price
        {priceSort === "asc" && <ArrowUp className="ml-2 h-4 w-4" />}
        {priceSort === "desc" && <ArrowDown className="ml-2 h-4 w-4" />}
        {priceSort === null && (
          <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground opacity-50" />
        )}
      </Button>
      </div>
    </>
  );
}
