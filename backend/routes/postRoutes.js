import express from "express";
import {
	createPost,
	deletePost,
	getPost,
	likeUnlikePost,
	replyToPost,
	getFeedPosts,
	getUserPosts,
	getUserReplies,
	deleteReply,
	bookmarkPost,
	getSavedPosts,
} from "../controllers/postController.js";
import protectRoute from "../middlewares/protectRoute.js";
import multer from "multer";

const upload = multer({ dest: "uploads/" });

const router = express.Router();

router.get("/feed", getFeedPosts);
router.get("/saved", protectRoute, getSavedPosts);
router.get("/user/:username/replies", getUserReplies);
router.get("/user/:username", getUserPosts);
router.get("/:id", getPost);
router.post("/create", protectRoute, upload.single("img"), createPost);
router.put("/like/:id", protectRoute, likeUnlikePost);
router.put("/reply/:id", protectRoute, replyToPost);
router.delete("/:id", protectRoute, deletePost);
router.delete("/:id/reply/:replyId", protectRoute, deleteReply);
router.put("/bookmark/:id", protectRoute, bookmarkPost);

export default router;
