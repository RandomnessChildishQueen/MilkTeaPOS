
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";

import { Trash2, PenLine, Ban, ArchiveRestore } from "lucide-react";

import { useAddons } from "@/hooks/useAddons";
import AddonModal from "./AddonModal";

export function AvailableAddons({
  searchQuery,
  nameSort,
  priceSort,
}: {
  searchQuery: string;
  nameSort: "asc" | "desc" | null;
  priceSort: "asc" | "desc" | null;
}) {
  const { addons, filteredAddons, toggleStock, deleteAddon } =
    useAddons(searchQuery);

  const displayAddons = [...(searchQuery ? filteredAddons : addons)].sort(
    (a, b) => {
      if (nameSort) {
        return nameSort === "asc"
          ? a.addon_name.localeCompare(b.addon_name)
          : b.addon_name.localeCompare(a.addon_name);
      }
      if (priceSort) {
        const aPrice = a.price as unknown as number ?? 0;
        const bPrice = b.price as unknown as number ?? 0;
        return priceSort === "asc" ? aPrice - bPrice : bPrice - aPrice;
      }
      return 0;
    },
  );

  return (
    <div className="flex flex-col flex-wrap gap-2 justify-start">
      <div className="flex flex-row flex-wrap gap-2 items-center justify-between">
        <h2 className="py-2">Add-ons</h2>
        <AddonModal mode="Add" variant="p-4 h-10" buttonText="+ New Add-on"/>
      </div>
      {displayAddons.length === 0 ? (
        <div className="flex flex-col justify-center p-8 text-center">
          <p>No add-ons available. Start adding add-ons!</p>
        </div>
      ) : (
        displayAddons.map((addon) => (
          <Card
            key={addon.addon_id}
            className="flex flex-row flex-wrap justify-between items-center overflow-hidden"
          >
            <CardHeader className="flex flex-1 flex-row items-center justify-start space-y-0 gap-4 p-4 bg-card z-10">
              <img
                src={addon.image_url || ""}
                alt={addon.addon_name}
                className="min-w-15 w-20 h-15 shrink-0 object-cover rounded-md bg-muted"
                onError={(e) => {
                  e.currentTarget.onerror = null; // prevent infinite loop
                  e.currentTarget.src = `https://placehold.co/40x40/e2e8f0/94a3b8?text=${encodeURIComponent(addon.addon_name[0])}`;
                }}
              />

            </CardHeader>
            <CardContent className="flex flex-3 flex-col items-baseline gap-2 justify-around py-5">
              <CardTitle>{addon.addon_name}</CardTitle>
              <div className="flex flex-row gap-8">
              <div className="flex flex-col items-start gap-2 text-start">
                  <strong>Price:</strong>
                  <p>
                     {addon.price}
                  </p>
              </div>
                <p><strong>Stock:</strong> {addon.in_stock ? "In Stock" : "Out of Stock"}</p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-1 flex-row border-none gap-2 justify-end">
              <AddonModal mode="Edit" variant="bg-secondary p-2 rounded-md text-primary-background" buttonText={<PenLine />} targetAddon={addon} />
              <Button
                className="bg-secondary p-2 rounded-md text-primary-background"
                type="button"
                onClick={() => toggleStock(addon.addon_id)}
              >
                {//addon.in_stock ? "Unavailable" : "Available"
                }
                {addon.in_stock ? <Ban /> : <ArchiveRestore />}
              </Button>
              <Button
                className="bg-danger p-2 rounded-md text-primary-foreground"
                type="button"
                onClick={() => deleteAddon(addon.addon_id)}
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
