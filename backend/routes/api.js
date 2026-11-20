const express = require("express");
const multer = require("multer");
const path = require("path");
const userController = require("../controllers/userController");
const PassWordResetController = require("../controllers/PassWordResetController");
const profileViewController = require("../controllers/ProfileViewController");
const companyController = require("../controllers/companyController");
const galleryController = require("../controllers/galleryController");
const connectController = require("../controllers/connectController");
const appointmentController = require("../controllers/appointmentController");
const userProductGalleryController = require("../controllers/userProductGalleryController");

// User
const { userProtect } = require("../middlewares/authUserMiddleware");

require("dotenv").config();

const router = express.Router();

// Set Up Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"), // Ensure files are saved in the 'uploads' folder
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)), // Naming files uniquely
});

const upload = multer({ storage }).fields([
  {
    name: "PrimaryLogo",
    maxCount: 1,
  },
  {
    name: "SecondaryLogo",
    maxCount: 1,
  },
  {
    name: "Favicon",
    maxCount: 1,
  },
  {
    name: "imgSrc",
    maxCount: 1,
  },
  {
    name: "categoryIcon",
    maxCount: 1,
  },
  {
    name: "categoryBanner",
    maxCount: 1,
  },
  {
    name: "thumbnailImage",
    maxCount: 1,
  },
  {
    name: "images",
    maxCount: 10,
  },
  {
    name: "userImage",
    maxCount: 1,
  },
  {
    name: "profilePhoto",
    maxCount: 1,
  },
  {
    name: "coverPhoto",
    maxCount: 1,
  },
  {
    name: "brandLogo",
    maxCount: 1,
  },
  {
    name: "galleryPhotos",
    maxCount: 4,
  },
  {
    name: "productImages",
    maxCount: 4,
  },
  {
    name: "companyLogo",
    maxCount: 1,
  },
  {
    name: "galleryImages",
    maxCount: 4,
  },
  {
    name: "productImage",
    maxCount: 1,
  },
]);

// User Login Route

// 🚀 Public Routes
router.post("/login", userController.loginUser); // User login (email and password)

router.get("/getLoggedInUser", userProtect, userController.getLoggedInUser); // Get logged-in user's profile

router.post("/register", userProtect, userController.createUser); // Create a new user
router.get("/userbyslug/:slug", userController.getUserBySlug); // Get User and Profile
router.delete(
  "/userbyslug/:slug",
  userProtect,
  userController.deleteUserBySlug,
); // Delete User and Profile
router.patch(
  "/userbyslug/:slug",
  userProtect,
  userController.updateUserOnlyBySlug,
); // Update User Data Only
router.patch(
  "/profilebyslug/:slug",
  upload,
  userProtect,
  userController.updateProfileBySlug,
); // Update Profile Data

// Users under same company
router.get("/by-company/:companyId", userController.getUsersByCompany);

// Get All Registered Users
router.get("/getAllUsers", userController.getAllUsers);
router.get("/exportUsersCSV", userController.exportUsersCSV);

// 🚀 Protected Routes (Requires Authentication)
router.patch("/change-password", userProtect, userController.changePassword);

// Password Reset Routes
router.post("/request-reset", PassWordResetController.requestPasswordReset);
router.post("/reset-password", PassWordResetController.resetPasswordWithOTP);

// Profile View Routes
router.get("/profile/:id/view", profileViewController.handleProfileView);
router.get(
  "/profile/:id/views",
  userProtect,
  profileViewController.getProfileViewCount,
);
router.get(
  "/profile/:id/views/daily",
  profileViewController.getProfileDailyViews,
);

// Company Profile Routes
router.post("/company", userProtect, companyController.createCompany);
router.get("/company", companyController.getCompanies);
router.get("/company/:id", companyController.getCompanyById);
router.put(
  "/company/:id",
  upload,
  userProtect,
  companyController.updateCompany,
);
router.delete("/company/:id", userProtect, companyController.deleteCompany);

// Gallery Routes Users
router.get("/gallery/:userId", galleryController.getGallery);
router.post(
  "/gallery/:userId",
  userProtect,
  upload,
  galleryController.addImages,
);
router.delete(
  "/gallery/:userId/:imageName",
  userProtect,
  galleryController.deleteImage,
);

// Connect Routes
router.get("/connect", userProtect, connectController.getAllConnects);
router.post("/connect", connectController.createConnect);
router.get(
  "/connect/user/:userId",
  userProtect,
  connectController.getConnectsByUserId,
);
router.put("/connect/:id", userProtect, connectController.updateConnect);
router.delete("/connect/:id", userProtect, connectController.deleteConnect);

// === Appointment API Routes ===
router.post("/appointments", appointmentController.createAppointment);
router.get(
  "/appointments",
  userProtect,
  appointmentController.getAllAppointments,
);

router.get(
  "/appointments/user/:userId",
  userProtect,
  appointmentController.getAppointmentsByUser,
);
router.get(
  "/appointments/:id",
  userProtect,
  appointmentController.getAppointmentById,
);
router.patch(
  "/appointments/:id",
  userProtect,
  appointmentController.updateAppointment,
);
router.delete(
  "/appointments/:id",
  userProtect,
  appointmentController.deleteAppointment,
);

// === User Product Gallery API Routes ===
router.post(
  "/user-product-gallery/:userId",
  upload,
  userProtect,
  userProductGalleryController.createProduct,
);
router.get(
  "/user-product-gallery/:userId",
  userProductGalleryController.getAllProducts,
);
router.put(
  "/user-product-gallery/:userId/:index",
  upload,
  userProtect,

  userProductGalleryController.updateProduct,
);
router.delete(
  "/user-product-gallery/:userId/:index",
  userProtect,

  userProductGalleryController.deleteProduct,
);

module.exports = router;
