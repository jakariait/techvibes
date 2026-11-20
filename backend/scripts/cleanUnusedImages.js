const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

// Models
const ProfileModel = require("../models/ProfileModel");
const GalleryModel = require("../models/GalleryModel");
const CompanyModel = require("../models/CompanyModel");
const UserProductGalleryModel = require("../models/UserProductGallery");

// Load environment variables
dotenv.config();

// Set to collect used image filenames
const usedImages = new Set();
const addImage = (img) => {
  if (img && typeof img === "string") {
    usedImages.add(path.basename(img));
  }
};

const collectUsedImages = async () => {
  // Profiles
  const profiles = await ProfileModel.find(
    {},
    "profilePhoto coverPhoto brandLogo",
  );
  profiles.forEach(({ profilePhoto, coverPhoto, brandLogo }) => {
    addImage(profilePhoto);
    addImage(coverPhoto);
    addImage(brandLogo);
  });

  // Company
  const company = await CompanyModel.find({}, "companyLogo");
  company.forEach(({ companyLogo }) => addImage(companyLogo));

  // Gallery
  const gallery = await GalleryModel.find({}, "galleryImages");
  gallery.forEach(({ galleryImages }) =>
    (galleryImages || []).forEach((image) => addImage(image)),
  );

  // User Product Gallery
  const userProductGallery = await UserProductGalleryModel.find(
    {},
    "products.productImage",
  );
  userProductGallery.forEach(({ products }) =>
    (products || []).forEach(({ productImage }) => addImage(productImage)),
  );
};

const main = async () => {
  const dryRun = process.argv.includes("--dry-run");

  await mongoose.connect(process.env.MONGO_URI);

  await collectUsedImages();

  const uploadsDir = path.join(__dirname, "../uploads");
  const allFiles = await fs.promises.readdir(uploadsDir, { withFileTypes: true });

  const unusedFiles = allFiles
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((file) => !usedImages.has(file));

  if (unusedFiles.length === 0) {
    console.log("✅ No unused images to delete. Uploads folder is clean.");
    return;
  }

  let deletedCount = 0;
  for (const file of unusedFiles) {
    try {
      await fs.promises.unlink(path.join(uploadsDir, file));
      deletedCount++;
    } catch (err) {
      console.error(`❌ Failed to delete ${file}:`, err);
    }
  }

  console.log(
    `✅ Cleanup complete. ${deletedCount} unused image(s) deleted.`,
  );
};

main()
  .catch((err) => {
    console.error("❌ Cleanup failed:", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
