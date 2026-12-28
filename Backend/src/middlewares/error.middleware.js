const errorMiddleware = (err, req, res, next) => {
    console.error("EXACT ERROR STACK:", err.stack); 
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let errors = err.errors || [];

    // Invalid MongoDB ObjectId
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Mongoose schema validation error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation failed";

        errors = Object.values(err.errors).map((error) => ({
            field: error.path,
            message: error.message
        }));
    }

    // Duplicate MongoDB unique field
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0];
        message = field
            ? `${field} already exists`
            : "Duplicate value";
    }

    // Invalid JSON request body
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        statusCode = 400;
        message = "Invalid JSON request body";
    }

    // Log unexpected server errors
    if (statusCode >= 500) {
        console.error(err);
    }

    res.status(statusCode).json({
        success: false,
        message,
        errors,
        ...(process.env.NODE_ENV === "development" && {
            stack: err.stack
        })
    });
};

export  default errorMiddleware ;