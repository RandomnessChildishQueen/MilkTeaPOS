//import { client } from "@/utils/api.ts";

export const uploadFile = async (file: File | null) => {
  const API_URL = import.meta.env.VITE_API_URL;

  try {
    let imageUrl = "";
    if (file) {
      const formData = new FormData();
      formData.append("image", file);

      const uploadRes = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        alert("File failed to upload");
        return "";
      }

      const data = await uploadRes.json();

      if ("error" in data) {
        console.error("Error in uploading file:", data.error);
        alert(`Failed to upload file: ${data.error}`);
        return "";
      }
      imageUrl = data.url as string;
    }
    return imageUrl;
  } catch (error) {
    console.error("Cannot upload file", error);
    return "";
  }
};

export const discardUploadedFile = async (url: string) => {
  const API_URL = import.meta.env.VITE_API_URL;
  try {
    await fetch(`${API_URL}/api/upload`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch (error) {
    console.error("Failed to discard uploaded file", error);
  }
};

// "http://localhost:3000/images/upload/x.png" -> "/images/upload/x.png"
export const toStoredImageUrl = (url: string) => {
  const API_URL = import.meta.env.VITE_API_URL;
  return API_URL && url.startsWith(API_URL) ? url.slice(API_URL.length) : url;
};
