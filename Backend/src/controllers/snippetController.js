import Snippet  from "../models/snippetModel.js";
import {ApiError} from "../utils/apiError.js";

// GET all snippets
const getAllSnippets = async (req, res) => {
    const snippets = await Snippet.find().sort({ createdAt: -1 });;

    res.status(200).json({
        success: true,
        data: snippets,
        message: "Snippets fetched successfully"
    });
};


// GET one snippet
const getSingleSnippet = async (req, res) => {
    const { id } = req.params;

    const snippet = await Snippet.findById(id);

    if (!snippet) {
        throw new ApiError(404, "Snippet not found");
    }

    res.status(200).json({
        success: true,
        data: snippet,
        message: "Snippet fetched successfully"
    });
};


// CREATE snippet
const createSnippet = async (req, res) => {
    const { title, code, language, tags } = req.body;

    if (!title?.trim() || !code?.trim()) {
        throw new ApiError(400, "Title and code are required");
    }

    const snippet = await Snippet.create({
        title,
        code,
        language,
        tags
    });

    res.status(201).json({
        success: true,
        data: snippet,
        message: "Snippet saved successfully"
    });
};


// UPDATE snippet
const updateSnippet = async (req, res) => {
    const { id } = req.params;

    const snippet = await Snippet.findByIdAndUpdate(
        id,
        req.body,
        {
            returnDocument:"after",
            runValidators: true
        }
    );

    if (!snippet) {
        throw new ApiError(404, "Snippet not found");
    }

    res.status(200).json({
        success: true,
        data: snippet,
        message: "Snippet updated successfully"
    });
};


// DELETE snippet
const deleteSnippet = async (req, res) => {
    const { id } = req.params;

    const snippet = await Snippet.findByIdAndDelete(id);

    if (!snippet) {
        throw new ApiError(404, "Snippet not found");
    }

    res.status(200).json({
        success: true,
        data: snippet,
        message: "Snippet deleted successfully"
    });
};


export {
    getAllSnippets,
    getSingleSnippet,
    createSnippet,
    updateSnippet,
    deleteSnippet
};