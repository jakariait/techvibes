const fs = require("fs");
const path = require("path");

const UPLOADS_DIR = path.join(__dirname, "../uploads");

const unlinkImage = async (filename) => {
  if (!filename || typeof filename !== "string") return;
  try {
    await fs.promises.unlink(path.join(UPLOADS_DIR, filename));
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.error(`❌ Failed to unlink ${filename}:`, err);
    }
  }
};

module.exports = unlinkImage;
