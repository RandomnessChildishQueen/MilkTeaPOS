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

import { useAddons } from "@/hooks/useAddons.ts";
import type { Addon } from "@/hooks/useAddons.ts";

interface AddonModalProps {
  mode: "Add" | "Edit";
  variant: string;
  buttonText: React.ReactNode;
  targetAddon?: Addon;
}

export default function AddonModal({ mode, variant, buttonText, targetAddon }: AddonModalProps) {
  const {
    addon,
    setAddon,
    newAddon,
    setNewAddon,
    generateAddonId,
    handleAddAddon,
    handleEditAddon,
    errors,
  } = useAddons();

  useEffect(() => {
    if (mode === "Edit" && targetAddon) {
      setAddon({
        addon_id: targetAddon.addon_id,
        addon_name: targetAddon.addon_name,
        in_stock: targetAddon.in_stock,
        image: targetAddon.image_url,
        price: Number(targetAddon.price),
      });
    }
  }, [mode, setAddon, targetAddon]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={variant}>{buttonText}</Button>
      </DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(e) =>
            mode === "Add"
              ? handleAddAddon(e)
              : handleEditAddon(e, targetAddon?.addon_id ?? "")
          }
        >
          <DialogHeader>
            <DialogTitle>{mode} Addon</DialogTitle>
          </DialogHeader>
          <Field className="mx-auto flex justify-center items-center w-1/3 h-40 text-center">
            <ImageUpload
              value={mode === "Edit" ? (addon?.image ?? null) : newAddon.image || null}
              onChange={(file) =>
                mode === "Add"
                  ? setNewAddon({ ...newAddon, image: file })
                  : setAddon((prev) => prev && { ...prev, image: file })
              }
            />
          </Field>
          <FieldGroup className="flex flex-col">
            <Field>
              <Label htmlFor="addon_name">Add-on Name</Label>
              <Input
                id="addon_name"
                value={mode === "Edit" ? (addon?.addon_name ?? "") : newAddon.addon_name}
                className={errors.addon_name ? "border-red-500" : ""}
                onChange={(e) =>
                  mode === "Add"
                    ? setNewAddon({ ...newAddon, addon_name: e.target.value })
                    : setAddon((prev) => prev && { ...prev, addon_name: e.target.value })
                }
              />
              {errors.addon_name && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.addon_name}
                </p>
              )}
            </Field>
            <Field className="flex flex-col">
              <div className="flex flex-row">
                <Label className="flex flex-1" htmlFor="addon_id">
                  Add-on ID
                </Label>
                <Input
                  className={
                    errors.addon_id
                      ? "border-red-500 flex flex-2"
                      : "flex flex-2"
                  }
                  id="addon_id"
                  value={mode === "Edit" ? (addon?.addon_id ?? "") : newAddon.addon_id}
                  onChange={(e) =>
                    mode === "Add"
                      ? setNewAddon({ ...newAddon, addon_id: e.target.value })
                      : setAddon((prev) => prev && { ...prev, addon_id: e.target.value })
                  }
                />
                <Button
                  className="flex flex-1"
                  type="button"
                  onClick={async () => {
                    const generated = await generateAddonId(
                      mode === "Edit" ? (addon?.addon_name ?? "") :
                        newAddon.addon_name,
                    );
                    if (mode === "Edit") {
                      setAddon((prev) => prev && {
                        ...prev,
                        addon_id: generated,
                      });
                    } else {
                      setNewAddon({
                        ...newAddon,
                        addon_id: generated,
                      });
                    }
                  }}
                >
                  Generate ID
                </Button>
              </div>
              {errors.addon_id && (
                <p className="text-sm text-red-500 mt-1">{errors.addon_id}</p>
              )}

              <Label className="flex flex-1" htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                min="0"
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e") {
                    e.preventDefault();
                  }
                }}
                placeholder="0.00"
                value={mode === "Edit" ? (addon?.price ?? 0) : newAddon.price}
                onChange={(e) =>
                  mode === "Add"
                    ? setNewAddon({ ...newAddon, price: parseFloat(e.target.value) || 0 })
                    : setAddon((prev) => prev && { ...prev, price: parseFloat(e.target.value) || 0 })
                }
              />
              {errors.prices && (
                <p className="text-sm text-red-500 text-center w-full mb-2">
                  {errors.prices}
                </p>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline"
                onClick={() => {
                  if (mode === "Edit" && targetAddon) {
                    setAddon({
                      addon_id: targetAddon.addon_id,
                      addon_name: targetAddon.addon_name,
                      in_stock: targetAddon.in_stock,
                      image: targetAddon.image_url,
                      price: Number(targetAddon.price),
                    });
                  }
                  else {
                    setNewAddon({
                      addon_id: "",
                      addon_name: "",
                      in_stock: false,
                      image: "",
                      price: 0,
                    });
                  }}
                }>Cancel</Button>
            </DialogClose>
            <Button type="submit">{mode === "Add" ? "Add Add-on" : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
