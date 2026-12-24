
import express from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import adminMiddleware from "../../middleware/admin.middleware.js";

import {
    removeBookController
} from "./admin.controller.js";

const router = express.Router();

// Admin only: remove a book from the catalog
router.delete(
    "/books/:bookId",
    authMiddleware,
    adminMiddleware,
    removeBookController
);

export default router;
