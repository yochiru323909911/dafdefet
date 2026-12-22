import jwt from "jsonwebtoken";
import User from "../models/User.js"

export const authMiddleware = async(req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

         const user = await User.findOne({
            _id: decoded.userId,
            isDeleted: false
        }).select("_id role isBlocked");

           if (!user) {
            return res.status(401).json({
                message: "User not found or account is inactive"
            });
        }

        req.user = {
            userId: user._id,
            role: user.role,
            isBlocked: user.isBlocked
        };

        next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

export default authMiddleware;
