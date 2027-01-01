import express from "express";
import {snippetRouter} from "./routes/snippetRoutes.js"
import  { authRouter } from "./routes/authRoutes.js"
import cors from "cors";
import cookieParser from "cookie-parser";
import errorMiddleware from "./middlewares/error.middleware.js";
import ApiError from "./utils/apiError.js";

const app = express();

app.use(cors({origin:process.env.CORS_ORIGIN, credentials: true}));
app.use(express.json({limit:"16kb"}));
app.use(express.urlencoded({extended:true}))

app.use(cookieParser())

app.use("/api/snippets",snippetRouter);
app.use("/api/users",authRouter)
app.use((req, res, next) => {
    next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});
app.use(errorMiddleware);
export default app;