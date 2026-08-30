//import { client } from "@/utils/api.ts";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Trash2, PenLine, Ban, ArchiveRestore } from "lucide-react";

import Header from "@/components/Header.tsx";
import Searchbar from "@/components/Searchbar.tsx";
import SortControls from "@/components/SortControls.tsx";
//import ImageUpload from "@/components/ImageUpload.tsx";
import FlavorModal from "@/components/FlavorModal.tsx";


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
          <AvailableFlavors
            searchQuery={searchQuery}
            nameSort={nameSort}
            priceSort={priceSort}
          />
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

function AvailableFlavors({
  searchQuery,
  nameSort,
  priceSort,
}: {
  searchQuery: string;
  nameSort: "asc" | "desc" | null;
  priceSort: "asc" | "desc" | null;
}) {
  const { flavors, filteredFlavors, toggleStock, deleteFlavor } =
    useFlavors(searchQuery);

  const displayFlavors = [...(searchQuery ? filteredFlavors : flavors)].sort(
    (a, b) => {
      if (nameSort) {
        return nameSort === "asc"
          ? a.flavor_name.localeCompare(b.flavor_name)
          : b.flavor_name.localeCompare(a.flavor_name);
      }
      if (priceSort) {
        const aPrice = a.variants[0]?.base_price as unknown as number ?? 0;
        const bPrice = b.variants[0]?.base_price as unknown as number ?? 0;
        return priceSort === "asc" ? aPrice - bPrice : bPrice - aPrice;
      }
      return 0;
    },
  );

  return (
    <div className="flex flex-col flex-wrap gap-2 justify-start">
      <div className="flex flex-row flex-wrap gap-2 items-center justify-between">
        <h2 className="py-2">Flavors</h2>
        <FlavorModal mode="Add" variant="p-4 h-10" buttonText="+ New Flavor"/>
      </div>
      {displayFlavors.length === 0 ? (
        <div className="flex flex-col justify-center p-8 text-center">
          <p>No flavors available. Start adding flavors!</p>
        </div>
      ) : (
        displayFlavors.map((flavor) => (
          <Card
            key={flavor.flavor_id}
            className="flex flex-row justify-between items-center overflow-hidden"
          >
            <CardHeader className="flex flex-1 flex-row items-center justify-start space-y-0 gap-4 p-4 bg-card z-10">
              <img
                src={flavor.image_url || ""}
                alt={flavor.flavor_name}
                className="min-w-15 w-20 h-15 shrink-0 object-cover rounded-md bg-muted"
                onError={(e) => {
                  e.currentTarget.onerror = null; // prevent infinite loop
                  e.currentTarget.src = `https://placehold.co/40x40/e2e8f0/94a3b8?text=${encodeURIComponent(flavor.flavor_name[0])}`;
                }}
              />
              <CardTitle>{flavor.flavor_name}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-3 flex-row items-baseline gap-10 justify-around">
              <div className="flex flex-col items-start gap-2 text-start">
                {flavor.variants.map((variant) => (
                  <p key={variant.size}>
                    Price ({variant.size}): {variant.base_price}
                  </p>
                ))}
              </div>
              <p>Stock: {flavor.in_stock ? "In Stock" : "Out of Stock"}</p>
            </CardContent>
            <CardFooter className="flex flex-1 flex-row border-none gap-2 justify-end">
              <FlavorModal mode="Edit" variant="bg-secondary p-2 rounded-md text-primary-background" buttonText={<PenLine />} targetFlavor={flavor} />
              <Button
                className="bg-secondary p-2 rounded-md text-primary-background"
                type="button"
                onClick={() => toggleStock(flavor.flavor_id)}
              >
                {//flavor.in_stock ? "Unavailable" : "Available"
                }
                {flavor.in_stock ? <Ban /> : <ArchiveRestore />}
              </Button>
              <Button
                className="bg-danger p-2 rounded-md text-primary-foreground"
                type="button"
                onClick={() => deleteFlavor(flavor.flavor_id)}
              >
                <Trash2 />
              </Button>
            </CardFooter>
          </Card>
        ))
      )}
    </div>
  );
}

export default Menu;
