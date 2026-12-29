import { Router } from "express";
import { auth, optionalAuth } from "../middleware/auth.middleware.js";
import { getFeed, createPost, toggleLike, deletePost } from "../controllers/post.controller.js";

const router = Router();

router.get("/", optionalAuth, getFeed);
router.post("/", auth, createPost);
router.post("/:postId/like", auth, toggleLike);
router.delete("/:postId", auth, deletePost);

export default router;
