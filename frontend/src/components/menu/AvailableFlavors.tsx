
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";

import { Trash2, PenLine, Ban, ArchiveRestore } from "lucide-react";

import { useFlavors } from "@/hooks/useFlavors";
import FlavorModal from "./FlavorModal";

export function AvailableFlavors({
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
            className="flex flex-row flex-wrap justify-between items-center overflow-hidden"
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

            </CardHeader>
            <CardContent className="flex flex-3 flex-col items-baseline gap-2 justify-around py-5">
              <CardTitle>{flavor.flavor_name}</CardTitle>
              <div className="flex flex-row gap-8">
              <div className="flex flex-col items-start gap-2 text-start">
                  <strong>Price:</strong>
                  {flavor.variants.map((variant) => (
                  <p key={variant.size}>
                     {variant.size}: {variant.base_price}
                  </p>
                ))}
              </div>
                <p><strong>Stock:</strong> {flavor.in_stock ? "In Stock" : "Out of Stock"}</p>
              </div>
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
