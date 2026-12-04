import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
//import { PenLine } from "lucide-react";

import ImageUpload from "@/components/ImageUpload.tsx";

import { useFlavors } from "@/hooks/useFlavors.ts";
import type { Flavor } from "@/hooks/useFlavors.ts";

interface FlavorModalProps {
  mode: "Add" | "Edit";
  variant: string;
  buttonText: React.ReactNode;
  targetFlavor?: Flavor;
}

export default function FlavorModal({ mode, variant, buttonText, targetFlavor }: FlavorModalProps) {
  const {
    flavor,
    setFlavor,
    newFlavor,
    setNewFlavor,
    generateFlavorId,
    cupSizes,
    handleAddFlavor,
    handleEditFlavor,
    errors,
  } = useFlavors();

  useEffect(() => {
    if (mode === "Edit" && targetFlavor) {
      setFlavor({
        flavor_id: targetFlavor.flavor_id,
        flavor_name: targetFlavor.flavor_name,
        in_stock: targetFlavor.in_stock,
        image: targetFlavor.image_url,
        variants: targetFlavor.variants.map((v) => ({
          size: v.size,
          base_price: Number(v.base_price),
        })),
      });
    }
  }, [mode, setFlavor, targetFlavor]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={variant}>{buttonText}</Button>
      </DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(e) =>
            mode === "Add"
              ? handleAddFlavor(e)
              : handleEditFlavor(e, targetFlavor?.flavor_id ?? "")
          }
        >
          <DialogHeader>
            <DialogTitle>{mode} Flavor</DialogTitle>
          </DialogHeader>
          <Field className="mx-auto flex justify-center items-center w-1/3 h-40 text-center">
            <ImageUpload
              value={mode === "Edit" ? (flavor?.image ?? null) : newFlavor.image || null}
              onChange={(file) =>
                mode === "Add"
                  ? setNewFlavor({ ...newFlavor, image: file })
                  : setFlavor((prev) => prev && { ...prev, image: file })
              }
            />
          </Field>
          <FieldGroup className="flex flex-col">
            <Field>
              <Label htmlFor="flavor_name">Flavor Name</Label>
              <Input
                id="flavor_name"
                value={mode === "Edit" ? (flavor?.flavor_name ?? "") : newFlavor.flavor_name}
                className={errors.flavor_name ? "border-red-500" : ""}
                onChange={(e) =>
                  mode === "Add"
                    ? setNewFlavor({ ...newFlavor, flavor_name: e.target.value })
                    : setFlavor((prev) => prev && { ...prev, flavor_name: e.target.value })
                }
              />
              {errors.flavor_name && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.flavor_name}
                </p>
              )}
            </Field>
            <Field className="flex flex-col">
              <div className="flex flex-row">
                <Label className="flex flex-1" htmlFor="flavor_id">
                  Flavor ID
                </Label>
                <Input
                  className={
                    errors.flavor_id
                      ? "border-red-500 flex flex-2"
                      : "flex flex-2"
                  }
                  id="flavor_id"
                  value={mode === "Edit" ? (flavor?.flavor_id ?? "") : newFlavor.flavor_id}
                  onChange={(e) =>
                    mode === "Add"
                      ? setNewFlavor({ ...newFlavor, flavor_id: e.target.value })
                      : setFlavor((prev) => prev && { ...prev, flavor_id: e.target.value })
                  }
                />
                <Button
                  className="flex flex-1"
                  type="button"
                  onClick={async () => {
                    const generated = await generateFlavorId(
                      mode === "Edit" ? (flavor?.flavor_name ?? "") :
                        newFlavor.flavor_name,
                    );
                    if (mode === "Edit") {
                      setFlavor((prev) => prev && {
                        ...prev,
                        flavor_id: generated,
                      });
                    } else {
                      setNewFlavor({
                        ...newFlavor,
                        flavor_id: generated,
                      });
                    }
                  }}
                >
                  Generate ID
                </Button>
              </div>
              {errors.flavor_id && (
                <p className="text-sm text-red-500 mt-1">{errors.flavor_id}</p>
              )}
            </Field>
          </FieldGroup>
          <FieldGroup className="flex flex-row">
            {cupSizes.map((size) => {
              const matchingSizePriceObj = (mode === "Edit" ? (flavor?.variants ?? []) : newFlavor.variants).find(
                (item) => item.size === size,
              );
              const price = matchingSizePriceObj
                ? matchingSizePriceObj.base_price
                : 0;

              return (
                <Field key={size} className="flex flex-1">
                  <Label htmlFor={`${size}_price`}>Price ({size})</Label>
                  <Input
                    id={`${size}_price`}
                    type="number"
                    min="0"
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e") {
                        e.preventDefault();
                      }
                    }}
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => {
                      const updatedPrice = parseFloat(e.target.value);

                      const updatedSizePrices = mode === "Edit" ? [...(flavor?.variants ?? [])] : [...newFlavor.variants];
                      const targetIndex = updatedSizePrices.findIndex(
                        (item) => item.size === size,
                      );
                      if (targetIndex >= 0) {
                        updatedSizePrices[targetIndex] = {
                          ...updatedSizePrices[targetIndex],
                          base_price: updatedPrice,
                        };
                      } else {
                        updatedSizePrices.push({
                          size,
                          base_price: updatedPrice,
                        });
                      }
                      if (mode === "Add") {
                        setNewFlavor({
                          ...newFlavor,
                          variants: updatedSizePrices,
                        });
                      } else {
                        setFlavor((prev) => prev && {
                          ...prev,
                          variants: updatedSizePrices,
                        });
                      }
                    }}
                    />
                </Field>
              );
            })}
          </FieldGroup>
          {errors.prices && (
            <p className="text-sm text-red-500 text-center w-full mb-2">
              {errors.prices}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline"
                onClick={() => {
                  if (mode === "Edit" && targetFlavor) {
                    setFlavor({
                      flavor_id: targetFlavor.flavor_id,
                      flavor_name: targetFlavor.flavor_name,
                      in_stock: targetFlavor.in_stock,
                      image: targetFlavor.image_url,
                      variants: targetFlavor.variants.map((v) => ({
                        size: v.size,
                        base_price: Number(v.base_price),
                      })),
                    });
                  }
                  else {
                    setNewFlavor({
                      flavor_id: "",
                      flavor_name: "",
                      in_stock: false,
                      image: "",
                      variants: [],
                    });
                  }}
                }>Cancel</Button>
            </DialogClose>
            <Button type="submit">{mode === "Add" ? "Add Flavor" : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
