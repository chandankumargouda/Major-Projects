
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// ========================================
// CLOUDFLARE WORKERS AI CONFIGURATION
// ========================================

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

const MODEL =
  process.env.CLOUDFLARE_IMAGE_MODEL ||
  "@cf/black-forest-labs/flux-2-klein-4b";

const API_URL =
  `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/ai/run/${MODEL}`;

const OUTPUT_DIR = path.resolve(
  process.cwd(),
  "public/generated/images"
);

// ========================================
// VISION AGENT
// ========================================

export const visionAgent = async (state) => {
  try {
    const prompt = state.prompt?.trim();

    if (!prompt) {
      throw new Error("Image prompt is required.");
    }

    if (!ACCOUNT_ID || !API_TOKEN) {
      throw new Error(
        "Cloudflare credentials are missing from .env"
      );
    }

    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    const isEditing = Boolean(state.image);

    console.log(
      isEditing
        ? "VISION AGENT: Editing image..."
        : "VISION AGENT: Generating image..."
    );

    // ====================================
    // CREATE MULTIPART REQUEST
    // ====================================

    const formData = new FormData();

    formData.append("prompt", prompt);
    formData.append("width", "1024");
    formData.append("height", "1024");

    // Add uploaded image for editing
    if (isEditing) {
      const uploadedImage = state.image;

      const imageBlob = new Blob(
        [uploadedImage.buffer],
        {
          type: uploadedImage.mimeType,
        }
      );

      formData.append(
        "input_image",
        imageBlob,
        uploadedImage.originalName || "input.png"
      );
    }

    // ====================================
    // CALL CLOUDFLARE API
    // ====================================

    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
      },

      body: formData,
      signal: AbortSignal.timeout(120000),
    });

    // ====================================
    // HANDLE API RESPONSE
    // ====================================

    if (!response.ok) {
      const errorText = await response.text();

      let errorMessage = errorText;

      try {
        const errorJson = JSON.parse(errorText);

        errorMessage =
          errorJson.errors
            ?.map((item) => item.message)
            .join(", ") ||
          errorJson.message ||
          errorText;
      } catch {
        // Keep original response text
      }

      throw new Error(
        `Cloudflare API Error (${response.status}): ${errorMessage}`
      );
    }

    const contentType =
      response.headers.get("content-type") || "";

    let imageBuffer;

    if (contentType.includes("application/json")) {
      const data = await response.json();

      const imageBase64 = data.result?.image;

      if (!imageBase64) {
        throw new Error(
          "Cloudflare did not return a generated image."
        );
      }

      imageBuffer = Buffer.from(imageBase64, "base64");

    } else {
      imageBuffer = Buffer.from(
        await response.arrayBuffer()
      );
    }

    if (!imageBuffer.length) {
      throw new Error("Generated image is empty.");
    }

    // ====================================
    // SAVE GENERATED IMAGE
    // ====================================

    const fileName = `image-${randomUUID()}.png`;

    const filePath = path.join(
      OUTPUT_DIR,
      fileName
    );

    await fs.writeFile(filePath, imageBuffer);

    // ====================================
    // CREATE PUBLIC IMAGE URL
    // ====================================

    const baseUrl = (
      process.env.AGENT_PUBLIC_URL ||
      "http://localhost:8000"
    ).replace(/\/$/, "");

    const imageUrl =
      `${baseUrl}/generated/images/${fileName}`;

    console.log(
      "VISION AGENT: Image saved successfully:",
      fileName
    );

    // ====================================
    // RETURN LANGGRAPH STATE
    // ====================================

    return {
      ...state,

      aiResponse: isEditing
        ? "Your image has been edited successfully!"
        : "Your image has been generated successfully!",

      images: [imageUrl],

      fileUrl: imageUrl,
      fileName,
    };

  } catch (error) {
    console.error("VISION AGENT ERROR:", error);

    throw error;
  }
};
