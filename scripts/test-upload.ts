import * as dotenv from "dotenv";
import * as path from "path";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import { Readable } from "stream";

// Load environment variables from the parent .env file
dotenv.config({ path: path.join(__dirname, "../.env") });

async function testUpload() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  console.log("------------------------------------------");
  console.log("TAYBEEN CLOUDINARY UPLOAD TEST SCRIPT");
  console.log("------------------------------------------");
  console.log(`Cloud Name:   ${cloudName}`);
  console.log(`API Key:      ${apiKey}`);
  console.log("------------------------------------------");

  if (!cloudName || !apiKey || !apiSecret) {
    console.error("ERROR: Cloudinary credentials must be set in your .env file.");
    process.exit(1);
  }

  // Configure Cloudinary SDK
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  try {
    console.log("Generating sample 200x200 image using sharp...");
    // Create a solid Taybeen-green image (#4A5E28)
    const sampleBuffer = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 3,
        background: { r: 74, g: 94, b: 40 },
      },
    })
      .avif({ quality: 80 })
      .toBuffer();

    console.log("Uploading optimized AVIF buffer to Cloudinary...");

    const result = (await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "taybeen_test",
          format: "avif",
          resource_type: "image",
        },
        (error, uploadResult) => {
          if (error) return reject(error);
          resolve(uploadResult);
        }
      );
      Readable.from(sampleBuffer).pipe(uploadStream);
    })) as any;

    console.log("\nSUCCESS: Image uploaded successfully!");
    console.log(`URL:        ${result.secure_url}`);
    console.log(`Public ID:  ${result.public_id}`);
    console.log(`Format:     ${result.format}`);
    console.log(`Dimensions: ${result.width}x${result.height}`);
    console.log("You can copy the URL into your browser to view the uploaded AVIF image!");
  } catch (error) {
    console.error("\nFAILURE: Failed to upload image.");
    console.error(error);
  }
}

testUpload();
