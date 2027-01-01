import {Router}  from "express";

import {loginUser,registerUser,logoutUser,refreshAccessToken}from "../controllers/authController.js"
import verifyJWT from "../middlewares/auth.middleware.js";

const router= Router();
router.post("/register",registerUser);
router.post("/login",loginUser);
router.post("/logout",verifyJWT,logoutUser)
router.post("/refresh-token",refreshAccessToken)
router.get("/test-auth", verifyJWT, (req, res) => {
    res.status(200).json({
        userId: req.user._id,
        email: req.user.email
    });
});


export { router as authRouter }
