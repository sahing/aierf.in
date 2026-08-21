import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary if environment variables are present
if (
  process.env.CLOUDINARY_CLOUD_NAME ||
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
) {
  cloudinary.config({
    cloud_name:
      process.env.CLOUDINARY_CLOUD_NAME ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY || "",
    api_secret: process.env.CLOUDINARY_API_SECRET || "",
    secure: true,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { file, folder = "angel_institute_media" } = body;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image file or URL provided for upload." },
        { status: 400 }
      );
    }

    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;

    // Check if full server-side Cloudinary credentials are configured
    if (cloudName && apiKey && process.env.CLOUDINARY_API_SECRET) {
      const uploadResult = await cloudinary.uploader.upload(file, {
        folder,
        resource_type: "auto",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      });

      return NextResponse.json({
        success: true,
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
        format: uploadResult.format,
        width: uploadResult.width,
        height: uploadResult.height,
        provider: "cloudinary",
      });
    }

    // Fallback mode if Cloudinary API keys are pending setup:
    // If input file is already a valid HTTP image URL or base64 data, host/return seamlessly
    let finalUrl = file;
    if (typeof file === "string" && file.startsWith("data:image")) {
      // Return data URI directly so image previews work instantly without requiring mandatory keys upfront
      finalUrl = file;
    }

    return NextResponse.json({
      success: true,
      url: finalUrl,
      public_id: `demo_${Date.now()}`,
      provider: "direct_fallback",
      message:
        "Image uploaded. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.example for production Cloudinary API sync.",
    });
  } catch (error: any) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to process image upload",
      },
      { status: 500 }
    );
  }
}
