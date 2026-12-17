
// import jwt from "jsonwebtoken";

// // export function authMiddleware(req, res, next) {

// //     // Check JWT secret
// //     if (!process.env.JWT_SECRET) {
// //         return res.status(500).json({
// //             error: "Server authentication configuration error."
// //         });
// //     }

// //     // Get token from cookies
// //     const token = req.cookies?.token;

// //     // Check token availability
// //     if (!token) {
// //         return res.status(401).json({
// //             error: "Access denied. No session token provided."
// //         });
// //     }

// //     try {
// //         // Verify JWT token
// //         const decoded = jwt.verify(
// //             token,
// //             process.env.JWT_SECRET
// //         );

// //         // Store decoded user information
// //         req.user = decoded;

// //         // Move to next middleware/controller
// //         return next();

// //     } catch (error) {
// //         return res.status(401).json({
// //             error: "Session expired or invalid. Please sign in again."
// //         });
// //     }
// // }
// export function authMiddleware(req, res, next) {
//     console.log("Cookies received:", req.cookies);
//     console.log("Token received:", req.cookies?.token);

//     const token = req.cookies?.token;

//     if (!token) {
//         return res.status(401).json({
//             error: "Access denied. No session token provided."
//         });
//     }

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         req.user = decoded;
//         return next();
//     } catch (error) {
//         console.error("JWT verification error:", error.message);

//         return res.status(401).json({
//             error: "Session expired or invalid. Please sign in again."
//         });
//     }
// }

import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
    console.log("Cookies:", req.cookies);
    console.log("Cookie token exists:", Boolean(req.cookies?.token));

    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            error: "Access denied. No session token provided."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log("JWT verified successfully");
        console.log("Decoded userId:", decoded.userId);

        req.user = decoded;

        return next();
    } catch (error) {
        console.error("JWT verification failed:", error.message);

        return res.status(401).json({
            error: "Session expired or invalid."
        });
    }
}