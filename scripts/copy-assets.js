const fs = require("fs");
const path = require("path");

function run() {
  const destDir = path.join(__dirname, "..", "public");

  // Source directories to look for images (frontend and admin public folders)
  const sourceDirs = [
    path.join(__dirname, "..", "..", "taybeen-frontend", "public"),
    path.join(__dirname, "..", "..", "admin-taybeen", "public")
  ];

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
    console.log(`Created destination directory: ${destDir}`);
  }

  // Only copy the two required layout images from the frontend folders (logo and decorative branch)
  const filesToCopy = [
    "TaybeenLogo.png",
    "OurStory.png"
  ];

  console.log("Copying required brand logo and banner assets to backend public folder...");

  let successCount = 0;
  for (const file of filesToCopy) {
    let copied = false;

    // Check each source directory in order
    for (const sourceDir of sourceDirs) {
      const src = path.join(sourceDir, file);
      const dest = path.join(destDir, file);

      if (fs.existsSync(src)) {
        try {
          fs.copyFileSync(src, dest);
          console.log(`[Copied] ${file} (from ${path.basename(path.dirname(sourceDir))})`);
          copied = true;
          successCount++;
          break; // Stop searching once copied
        } catch (err) {
          console.error(`[Error] Failed to copy ${file} from ${sourceDir}:`, err.message || err);
        }
      }
    }

    if (!copied) {
      console.warn(`[Warning] Could not find file anywhere: ${file}`);
    }
  }

  console.log(`Copying completed. Success: ${successCount}/${filesToCopy.length}`);
}

run();
