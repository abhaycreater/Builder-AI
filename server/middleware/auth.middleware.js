
import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            error: "Server authentication configuration error."
        });
    }

    // Get token from cookies
    const token = req.cookies?.token;

    // Check token availability
    if (!token) {
        return res.status(401).json({
            error: "Access denied. No session token provided."
        });
    }

    try {
        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Store decoded user information
        req.user = decoded;

        // Move to next middleware/controller
        return next();

    } catch (error) {
        return res.status(401).json({
            error: "Session expired or invalid. Please sign in again."
        });
    }
}
