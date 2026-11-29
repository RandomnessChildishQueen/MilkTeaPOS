import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
} from "@/components/ui/card";


import Header from "@/components/Header.tsx";
import Searchbar from "@/components/Searchbar.tsx";
import SortControls from "@/components/SortControls.tsx";

import { AvailableFlavors } from "@/components/menu/AvailableFlavors.tsx";
import { AvailableAddons } from "@/components/menu/AvailableAddons.tsx";


import { useFlavors } from "@/hooks/useFlavors.ts";

function Menu() {
  const [searchQuery, setSearchQuery] = useState("");
  const [nameSort, setNameSort] = useState<"asc" | "desc" | null>(null);
  const [priceSort, setPriceSort] = useState<"asc" | "desc" | null>(null);
  return (
    <>
      <Header text="Menu" />
      <div className="p-4 flex-1">
        <div>
          <SearchLayer
            onSearch={setSearchQuery}
            onSortChange={(n, p) => {
              setNameSort(n);
              setPriceSort(p);
            }}
          />
          <MenuNav />
        </div>
        <div className="flex flex-col gap-y-5">
          <CupSizes />
          <div className="flex flex-row flex-wrap justify-around gap-5 p-2">
            <AvailableFlavors
              searchQuery={searchQuery}
              nameSort={nameSort}
              priceSort={priceSort}
            />
            <AvailableAddons
              searchQuery={searchQuery}
              nameSort={nameSort}
              priceSort={priceSort}
            />
          </div>
        </div>
      </div>
    </>
  );
}

function SearchLayer({
  onSearch,
  onSortChange,
}: {
  onSearch: (query: string) => void;
  onSortChange: (
    nameSort: "asc" | "desc" | null,
    priceSort: "asc" | "desc" | null,
  ) => void;
}) {
  const [query, setQuery] = useState("");

  const handleSearch = () => {
    onSearch(query);
  };

  return (
    <div className="flex flex-row justify-start mb-5">
      <div className="w-4/5 h-9">
        <Searchbar
          value={query}
          onChange={setQuery}
          onSearch={handleSearch}
          className="w-full h-10"
        />
      </div>
      <SortControls onSortChange={onSortChange} />
    </div>
  );
}

function MenuNav() {
  return (
    <nav className="flex flex-row justify-start gap-x-4 py-4">
      <Button variant="outline" className="text-accent text-lg h-12 w-28">
        Flavors
      </Button>
      <Button variant="outline" className="text-accent text-lg h-12 w-28">
        Add ons
      </Button>
    </nav>
  );
}

function CupSizes() {
  const { cupSizes } = useFlavors();

  return (
    <div className="flex flex-col gap-2 justify-start">
      <h2 className="py-2">Cup Sizes</h2>
      <div className="flex flex-row gap-2 items-center">
        {cupSizes.map((size) => (
          <Card key={size} className="p-4">
            {size}
          </Card>
        ))}
        <Button className="p-4">+</Button>
      </div>
    </div>
  );
}

export default Menu;
