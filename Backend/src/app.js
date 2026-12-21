import express from "express";
import {snippetRouter} from "./routes/snippetRoutes.js"
import cors from "cors";
import cookieParser from "cookie-parser";
import errorMiddleware from "./middlewares/error.middleware.js";
import {ApiError} from "./utils/apiError.js";

const app = express();

app.use(cors({origin:"http://localhost:5173"}));
app.use(express.json({limit:"16kb"}));
app.use(express.urlencoded({extended:true}))

app.use(cookieParser())

app.use("/api/snippets",snippetRouter);
app.use((req, res, next) => {
    next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});
app.use(errorMiddleware);
export default app;