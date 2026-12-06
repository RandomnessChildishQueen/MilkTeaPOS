import { client } from "@/utils/api.ts";
import { uploadFile, discardUploadedFile, toStoredImageUrl } from "@/utils/fileUpload.ts";
import { useState, useEffect } from "react";

import type { InferResponseType } from "hono/client";

type Addons = InferResponseType<typeof client.api.addon.all.$get>;
export type Addon = Addons[0];

type AddonInput = {
  addon_id: string;
  addon_name: string;
  in_stock?: boolean;
  image: File | string | null;
  price?: number;
};

export function useAddons(searchQuery: string = "") {
  const API_URL = import.meta.env.VITE_API_URL;
  const [addons, setAddons] = useState<Addons>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [filteredAddons, setFilteredAddons] = useState<Addons>([]);
  const [addon, setAddon] = useState<AddonInput>();
  const [newAddon, setNewAddon] = useState<AddonInput>({
    addon_id: "",
    addon_name: "",
    in_stock: true,
    image: null,
    price: 0,
  });

  useEffect(() => {
    let cancelled = false;
    const timeout = setTimeout(async () => {
      const res = await client.api.addon.search.$get({
        query: { name: searchQuery },
      });
      const data = await res.json();
      if (cancelled) return;
      const normalized = data.map((f) => ({
        ...f,
        image_url: f.image_url?.startsWith("/")
          ? `${API_URL}${f.image_url}`
          : f.image_url,
      }));

      setFilteredAddons(normalized);
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    }
  }, [searchQuery]);

  useEffect(() => {
    async function fetchAddons() {
      try {
        const response = await client.api.addon.all.$get();
        const data = await response.json();

        if (Array.isArray(data)) {
          if (Array.isArray(data)) {
            const normalized = data.map((f) => ({
              ...f,
              image_url: f.image_url?.startsWith("/")
                ? `${API_URL}${f.image_url}`
                : f.image_url,
            }));
            setAddons(normalized);
          }
        } else {
          console.error("Backend returned invalid add-on data:", data);
          setAddons([]);
        }
      } catch (error) {
        console.error("Failed to fetch add-ons:", error);
      }
    }
    fetchAddons();
  }, []);

  const handleAddAddon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrors({});
    const formErrors: { [key: string]: string } = {};

    if (!newAddon.addon_name) {
      formErrors.addon_name = "Add-on name is required.";
    }
    if (!newAddon.addon_id) {
      formErrors.addon_id = "Please generate a Add-on ID.";
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    let uploadedUrl = "";
    try {
      //upload image first
      let imageUrl: string;
      if (typeof newAddon.image === "string") {
        imageUrl = toStoredImageUrl(newAddon.image);
      } else {
        uploadedUrl = await uploadFile(newAddon.image);
        imageUrl = uploadedUrl;
      }

      if (!imageUrl) {
        alert("Failed to upload image");
        return;
      }

      const createAddonInput = {
        addon_id: newAddon.addon_id,
        addon_name: newAddon.addon_name,
        in_stock: newAddon.in_stock ?? true,
        image_url: imageUrl,
        price: newAddon.price,
      };

      const response = await client.api.addon.add.$post({
        json: createAddonInput,
      });

      if (!response.ok) {
        if (uploadedUrl) await discardUploadedFile(uploadedUrl);
        const data = await response.json().catch(() => null);
        alert(data && "error" in data ? data.error : "Failed to add add-on",);
        return;
      }
      alert("Add-on added successfully");

      window.location.reload();
    } catch (error) {
      if (uploadedUrl) await discardUploadedFile(uploadedUrl);
      console.error("Failed to add addon:", error);
    }
  };

  const generateAddonId = async (addon_name: string): Promise<string> => {
    if (!addon_name) {
      alert("Try inputting a addon name first.");
      return "";
    }

    try {
      const response = await client.api.addon["generate-id"].$get({
        query: { addon_name },
      });
      const data = await response.json();

      if (!data) {
        alert("No Add-on ID generated.");
        return "";
      }

      if ("error" in data) {
        console.error("Backend Error:", data.error);
        alert(`Failed to generate ID: ${data.error}`);
        return "";
      }

      return data.addon_id;
    } catch (e) {
      console.error("Failed to generate addon ID:", e);
      return "";
    }
  };

  const handleEditAddon = async (
    e: React.FormEvent<HTMLFormElement>,
    addon_id: string,
  ) => {
    e.preventDefault();
    if (!addon) return;

    setErrors({});
    const formErrors: { [key: string]: string } = {};

    if (!addon.addon_name) {
      formErrors.addon_name = "Addon name is required.";
    }
    if (!addon.addon_id) {
      formErrors.addon_id = "Please generate a Addon ID.";
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    let uploadedUrl = "";
    try {

      if (!addon.image) {
        alert("No image selected");
        return;
      }
      //check if image is a string (URL) or a File
      let imageUrl: string;
      if (typeof addon.image === "string") {
        imageUrl = toStoredImageUrl(addon.image);
      } else {
        uploadedUrl = await uploadFile(addon.image);
        imageUrl = uploadedUrl;
        if (!imageUrl) return;
      }

      const updateAddonInput = {
        addon_id: addon.addon_id,
        addon_name: addon.addon_name,
        in_stock: addon.in_stock ?? true,
        image_url: imageUrl,
        price: addon.price,
      };

      const response = await client.api.addon[":id"].$put({
        param: { id: addon_id },
        json: updateAddonInput,
      });

      if (!response.ok) {
        if (uploadedUrl) await discardUploadedFile(uploadedUrl);
        alert("Failed to save changes");
        return;
      }
      alert("Add-on updated successfully");

      window.location.reload();
    } catch (error) {
      if (uploadedUrl) await discardUploadedFile(uploadedUrl);
      console.error("Failed to save changes to add-on:", error);
    }
  };

  const toggleStock = async (addon_id: string) => {
    const response = await client.api.addon[":id"].stock.$patch({
      param: { id: addon_id },
    });
    if (!response.ok) {
      alert("Failed to toggle stock");
      return;
    }
    setAddons((prev) =>
      prev.map((f) =>
        f.addon_id === addon_id ? { ...f, in_stock: !f.in_stock } : f,
      ),
    );
  };

  const deleteAddon = async (addon_id: string) => {
    if (!confirm("Are you sure you want to delete this add-on?")) return;
    const response = await client.api.addon[":id"].$delete({
      param: { id: addon_id },
    });
    if (!response.ok) {
      alert("Failed to delete add-on");
      return;
    }
    const message = await response.json();
    alert(message.message);
    setAddons((prev) => prev.filter((f) => f.addon_id !== addon_id));
  };

  return {
    addons,
    addon,
    setAddon,
    newAddon,
    setNewAddon,
    handleAddAddon,
    handleEditAddon,
    generateAddonId,
    errors,
    filteredAddons,
    setFilteredAddons,
    toggleStock,
    deleteAddon,
  };
}
