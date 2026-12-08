import { Router } from "express";

import {
    getAllSnippets,
    getSingleSnippet,
    createSnippet,
    updateSnippet,
    deleteSnippet
} from "../controllers/snippetController.js";

const router = Router();

router.route("/")
    .get(getAllSnippets)
    .post(createSnippet);

router.route("/:id")
    .get(getSingleSnippet)
    .put(updateSnippet)
    .delete(deleteSnippet);

export { router as snippetRouter };