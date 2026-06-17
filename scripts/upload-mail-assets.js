const fs = require("fs");
const path = require("path");
require("dotenv").config();
const { v2: cloudinary } = require("cloudinary");
const sharp = require("sharp");

// Configure Cloudinary from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const publicDir = path.join(__dirname, "..", "public");

const assets = [
  { key: "logo", filename: "TaybeenLogo.png" },
  { key: "welcomeHero", filename: "welcomeMail.png" },
  { key: "productAnnouncementHero", filename: "newproductMail.png" },
  { key: "affiliateApprovedHero", filename: "couponMail.png" },
];

async function run() {
  console.log("Starting upload of email assets to Cloudinary...");
  const uploadedUrls = {};

  for (const asset of assets) {
    const filePath = path.join(publicDir, asset.filename);
    if (!fs.existsSync(filePath)) {
      console.error(`\nError: Asset file not found: ${filePath}`);
      process.exit(1);
    }

    console.log(`Reading and uploading ${asset.filename}...`);
    
    // Read the file directly
    let imageBuffer;
    try {
      imageBuffer = fs.readFileSync(filePath);
    } catch (err) {
      console.error(`Failed to read file ${asset.filename}:`, err);
      process.exit(1);
    }

    // Upload buffer to Cloudinary
    try {
      const url = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "taybeen_mail_assets",
            resource_type: "image",
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result.secure_url);
          }
        );
        uploadStream.write(imageBuffer);
        uploadStream.end();
      });
      console.log(`[Uploaded] ${asset.key} -> ${url}`);
      uploadedUrls[asset.key] = url;
    } catch (err) {
      console.error(`Failed to upload ${asset.filename} to Cloudinary:`, err);
      process.exit(1);
    }
  }

  // Generate the updated assets.ts content
  const assetsTsPath = path.join(__dirname, "..", "src", "modules", "mail", "templates", "shared", "assets.ts");
  const tsContent = `export const BRAND_ASSETS = {
  logo: "${uploadedUrls.logo}",
  decorBranch: "/public/OurStory.png",
  welcomeHero: "${uploadedUrls.welcomeHero}",
  productAnnouncementHero: "${uploadedUrls.productAnnouncementHero}",
  affiliateApprovedHero: "${uploadedUrls.affiliateApprovedHero}",
};

export const getAssetUrl = (backendUrl: string, assetKey: keyof typeof BRAND_ASSETS): string => {
  const asset = BRAND_ASSETS[assetKey];
  if (asset.startsWith("http://") || asset.startsWith("https://")) {
    return asset;
  }
  return \`\${backendUrl}\${asset}\`;
};
`;

  fs.writeFileSync(assetsTsPath, tsContent, "utf8");
  console.log(`\nSuccessfully updated assets helper file at:\n${assetsTsPath}`);
  console.log("All email assets are now served dynamically from Cloudinary!");
}

run().catch((err) => {
  console.error("Execution failed:", err);
});
