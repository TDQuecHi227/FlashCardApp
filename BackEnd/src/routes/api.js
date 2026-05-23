const express = require("express");
const router = express.Router();
const { verifyToken,parseTokenOptional, authorizeRole } = require("../middleware/authMiddleware");
const { validateProfileUpdate, validateFlashcardSetCreate, validateFlashcardSetUpdate } = require("../validations/validator");
const profileController = require("../controllers/profileController");
const homeController = require("../controllers/homeController");
const courseController = require("../controllers/courseController");
const flashcardSetController = require("../controllers/flashcardSetController");
const initAPI = (app) => {
  router.get("/", (req, res) => {
    return res.send("Homepage");
  });
  router.get(
    "/user/profile",
    verifyToken,
    authorizeRole("user"),
    profileController.userProfile,
  );
  router.put(
    "/user/profile",
    verifyToken,
    authorizeRole("user"),
    validateProfileUpdate,
    profileController.updateProfile,
  );
  router.get(
    "/admin/profile",
    verifyToken,
    authorizeRole("admin"),
    profileController.adminProfile,
  );
  router.put(
    "/admin/profile",
    verifyToken,
    authorizeRole("admin"),
    validateProfileUpdate,
    profileController.updateProfile,
  );
  router.get("/home", homeController.getHomePage);
  router.get("/courses", courseController.getAllCourses);
  router.get("/courses/:id", courseController.getCourseDetail);

  // Api FlashCardSet
  //Create FlashCardSet
  router.post("/flashcard-sets", verifyToken, validateFlashcardSetCreate, flashcardSetController.createFlashCardSet);
  //Get All FlashCardSets
  router.get("/flashcard-sets", parseTokenOptional, flashcardSetController.getAllFlashCardSets);
  //Get FlashCardSet By Id
  router.get("/flashcard-sets/:id", parseTokenOptional, flashcardSetController.getFlashCardSetById);
  //Update FlashCardSet
  router.put("/flashcard-sets/:id", verifyToken, validateFlashcardSetUpdate, flashcardSetController.updateFlashCardSet);
  //Delete FlashCardSet
  router.delete("/flashcard-sets/:id", verifyToken, flashcardSetController.deleteFlashCardSet);
  // End Api FlashCardSet
  
  return app.use("/", router);
};
module.exports = initAPI;
