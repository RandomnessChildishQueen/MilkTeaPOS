import { client } from "@/utils/api.ts";
import { uploadFile, discardUploadedFile, toStoredImageUrl } from "@/utils/fileUpload.ts";
import { useState, useEffect } from "react";

import type { InferResponseType } from "hono/client";

type Flavors = InferResponseType<typeof client.api.flavor.all.$get>;
export type Flavor = InferResponseType<typeof client.api.flavor.all.$get>[0];

type FlavorInput = {
  flavor_id: string;
  flavor_name: string;
  in_stock?: boolean;
  image: File | string | null;
  variants: {
    size: string;
    base_price: number;
  }[];
};

export function useFlavors(searchQuery: string = "") {
  const API_URL = import.meta.env.VITE_API_URL;
  const [flavors, setFlavors] = useState<Flavors>([]);
  const [cupSizes, setCupSizes] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [filteredFlavors, setFilteredFlavors] = useState<Flavors>([]);
  const [flavor, setFlavor] = useState<FlavorInput>();
  const [newFlavor, setNewFlavor] = useState<FlavorInput>({
    flavor_id: "",
    flavor_name: "",
    in_stock: true,
    image: null,
    variants: cupSizes.map((size) => ({ size, base_price: 0 })),
  });

  useEffect(() => {
    let cancelled = false;
    const timeout = setTimeout(async () => {
      const res = await client.api.flavor.search.$get({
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

      setFilteredFlavors(normalized);
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    }
  }, [searchQuery]);

  useEffect(() => {
    async function fetchCupSizes() {
      try {
        const response = await client.api.flavor.sizes.$get();
        const data = await response.json();
        if (Array.isArray(data)) {
          setCupSizes(data);
        } else {
          console.error("Backend returned empty or invalid array:", data);
          setCupSizes(["M", "L"]);
        }
      } catch (error) {
        console.error("Failed to fetch cup sizes:", error);
        setCupSizes(["Medio", "Largrande"]);
      }
    }
    fetchCupSizes();
  }, []);

  useEffect(() => {
    async function fetchFlavors() {
      try {
        const response = await client.api.flavor.all.$get();
        const data = await response.json();

        if (Array.isArray(data)) {
          if (Array.isArray(data)) {
            const normalized = data.map((f) => ({
              ...f,
              image_url: f.image_url?.startsWith("/")
                ? `${API_URL}${f.image_url}`
                : f.image_url,
            }));
            setFlavors(normalized);
          }
        } else {
          console.error("Backend returned invalid flavors data:", data);
          setFlavors([]);
        }
      } catch (error) {
        console.error("Failed to fetch flavors:", error);
      }
    }
    fetchFlavors();
  }, []);

  const handleAddFlavor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrors({});
    const formErrors: { [key: string]: string } = {};

    if (!newFlavor.flavor_name) {
      formErrors.flavor_name = "Flavor name is required.";
    }
    if (!newFlavor.flavor_id) {
      formErrors.flavor_id = "Please generate a Flavor ID.";
    }

    const hasEmptyPrices = newFlavor.variants.some((p) => !p.base_price);
    if (hasEmptyPrices) {
      formErrors.prices = "All sizes must have a price.";
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    let uploadedUrl = ""; // only set if THIS submit uploaded a file

    try {
      //upload image first
      let imageUrl: string;

      if (typeof newFlavor.image === "string") {
        imageUrl = toStoredImageUrl(newFlavor.image);
      } else {
        uploadedUrl = await uploadFile(newFlavor.image);
        imageUrl = uploadedUrl;
      }

      if (!imageUrl) {
        alert("Failed to upload image");
        return;
      }

      const createFlavorInput = {
        flavor_id: newFlavor.flavor_id,
        flavor_name: newFlavor.flavor_name,
        in_stock: newFlavor.in_stock ?? true,
        image_url: imageUrl,
        size_prices: newFlavor.variants,
      };

      const response = await client.api.flavor.add.$post({
        json: createFlavorInput,
      });

      if (!response.ok) {
        if (uploadedUrl) await discardUploadedFile(uploadedUrl);
        alert("Failed to add flavor");
        return;
      }
      alert("Flavor added successfully");

      window.location.reload();
    } catch (error) {
      if (uploadedUrl) await discardUploadedFile(uploadedUrl);
      console.error("Failed to add flavor:", error);
    }
  };

  const generateFlavorId = async (flavor_name: string): Promise<string> => {
    if (!flavor_name) {
      alert("Try inputting a flavor name first.");
      return "";
    }

    try {
      const response = await client.api.flavor["generate-id"].$get({
        query: { flavor_name },
      });
      const data = await response.json();

      if (!data) {
        alert("No Flavor ID generated.");
        return "";
      }

      if ("error" in data) {
        console.error("Backend Error:", data.error);
        alert(`Failed to generate ID: ${data.error}`);
        return "";
      }

      return data.flavor_id;
    } catch (e) {
      console.error("Failed to generate flavor ID:", e);
      return "";
    }
  };

  const handleEditFlavor = async (
    e: React.FormEvent<HTMLFormElement>,
    flavor_id: string,
  ) => {
    e.preventDefault();
    if (!flavor) return;

    setErrors({});
    const formErrors: { [key: string]: string } = {};

    if (!flavor.flavor_name) {
      formErrors.flavor_name = "Flavor name is required.";
    }
    if (!flavor.flavor_id) {
      formErrors.flavor_id = "Please generate a Flavor ID.";
    }

    const hasEmptyPrices = flavor.variants.some((p) => !p.base_price);
    if (hasEmptyPrices) {
      formErrors.prices = "All sizes must have a price.";
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    let uploadedUrl = "";
    try {
      if (!flavor.image) {
        alert("No image selected");
        return;
      }

      let imageUrl: string;
      if (typeof flavor.image === "string") {
        imageUrl = toStoredImageUrl(flavor.image);
      } else {
        uploadedUrl = await uploadFile(flavor.image);
        imageUrl = uploadedUrl;
        if (!imageUrl) return; // uploadFile already alerted
      }

      const response = await client.api.flavor[":id"].$put({
        param: { id: flavor_id },
        json: {
          flavor_id: flavor.flavor_id,
          flavor_name: flavor.flavor_name,
          in_stock: flavor.in_stock ?? true,
          image_url: imageUrl,
          size_prices: flavor.variants,
        },
      });

      if (!response.ok) {
        if (uploadedUrl) await discardUploadedFile(uploadedUrl);
        alert("Failed to save changes");
        return;
      }
      alert("Flavor updated successfully");
      window.location.reload();
    } catch (error) {
      if (uploadedUrl) await discardUploadedFile(uploadedUrl);
      console.error("Failed to save changes to flavor:", error);
    }
  };

  const toggleStock = async (flavor_id: string) => {
    const response = await client.api.flavor[":id"].stock.$patch({
      param: { id: flavor_id },
    });
    if (!response.ok) {
      alert("Failed to toggle stock");
      return;
    }
    setFlavors((prev) =>
      prev.map((f) =>
        f.flavor_id === flavor_id ? { ...f, in_stock: !f.in_stock } : f,
      ),
    );
  };

  const deleteFlavor = async (flavor_id: string) => {
    if (!confirm("Are you sure you want to delete this flavor?")) return;
    const response = await client.api.flavor[":id"].$delete({
      param: { id: flavor_id },
    });
    if (!response.ok) {
      alert("Failed to delete flavor");
      return;
    }
    const message = await response.json();
    alert(message.message);
    setFlavors((prev) => prev.filter((f) => f.flavor_id !== flavor_id));
  };

  return {
    flavors,
    flavor,
    setFlavor,
    cupSizes,
    newFlavor,
    setNewFlavor,
    handleAddFlavor,
    handleEditFlavor,
    generateFlavorId,
    errors,
    filteredFlavors,
    setFilteredFlavors,
    toggleStock,
    deleteFlavor,
  };
}
