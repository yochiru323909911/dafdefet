
import { removeBook } from "./admin.service.js";

async function removeBookController(req, res) {
    try {
        const result = await removeBook(
            req.params.bookId,
            req.user.userId
        );

        return res.status(200).json(result);
    } catch (error) {
        const statusCode = error.message === "Invalid book id."
            ? 400
            : error.message === "Book not found or already removed."
                ? 404
                : 500;

        return res.status(statusCode).json({
            message: error.message
        });
    }
}

export { removeBookController };
