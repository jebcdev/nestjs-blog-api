"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HandleErrors = exports.handleAsyncErrors = exports.handleErrors = void 0;
const common_1 = require("@nestjs/common");
const DB_ERROR_CODES = {
    "23505": {
        type: "UNIQUE_VIOLATION",
        message: "This record already exists",
    },
    "23503": {
        type: "FOREIGN_KEY_VIOLATION",
        message: "Related record not found",
    },
    "23502": {
        type: "NOT_NULL_VIOLATION",
        message: "Required field is missing",
    },
    "23514": {
        type: "CHECK_VIOLATION",
        message: "Value does not meet constraints",
    },
    "42P01": {
        type: "UNDEFINED_TABLE",
        message: "Table does not exist",
    },
    "42703": {
        type: "UNDEFINED_COLUMN",
        message: "Column does not exist",
    },
    "08003": {
        type: "CONNECTION_EXCEPTION",
        message: "Database connection error",
    },
    "08006": {
        type: "CONNECTION_FAILURE",
        message: "Database connection failure",
    },
    "57014": {
        type: "QUERY_CANCELED",
        message: "Query was canceled",
    },
    "53300": {
        type: "TOO_MANY_CONNECTIONS",
        message: "Too many database connections",
    },
    "1062": {
        type: "DUPLICATE_ENTRY",
        message: "Duplicate entry found",
    },
    "1452": {
        type: "FOREIGN_KEY_CONSTRAINT",
        message: "Cannot add or update a child row",
    },
    "1048": {
        type: "COLUMN_CANNOT_BE_NULL",
        message: "Column cannot be null",
    },
    "1146": {
        type: "TABLE_DOESNT_EXIST",
        message: "Table does not exist",
    },
    "1054": {
        type: "UNKNOWN_COLUMN",
        message: "Unknown column in field list",
    },
    "2002": {
        type: "CONNECTION_ERROR",
        message: "Cannot connect to database server",
    },
    "1040": {
        type: "TOO_MANY_CONNECTIONS",
        message: "Too many connections to database",
    },
    P2025: {
        type: "RECORD_NOT_FOUND",
        message: "Record not found",
    },
    "23000": {
        type: "INTEGRITY_CONSTRAINT_VIOLATION",
        message: "Data integrity violation",
    },
};
const ERROR_PATTERNS = [
    {
        pattern: /duplicate key value violates unique constraint "(.+)"/i,
        handler: (match) => ({
            type: common_1.ConflictException,
            message: `Duplicate value found for constraint: ${match[1]}`,
            details: { constraint: match[1] },
        }),
    },
    {
        pattern: /violates foreign key constraint "(.+)"/i,
        handler: (match) => ({
            type: common_1.BadRequestException,
            message: `Foreign key constraint violation: ${match[1]}`,
            details: { constraint: match[1] },
        }),
    },
    {
        pattern: /null value in column "(.+)" violates not-null constraint/i,
        handler: (match) => ({
            type: common_1.BadRequestException,
            message: `Field '${match[1]}' is required`,
            details: { field: match[1] },
        }),
    },
    {
        pattern: /value too long for type character varying\((\d+)\)/i,
        handler: (match) => ({
            type: common_1.BadRequestException,
            message: `Value exceeds maximum length of ${match[1]} characters`,
            details: { maxLength: match[1] },
        }),
    },
    {
        pattern: /invalid input syntax for type (.+): "(.+)"/i,
        handler: (match) => ({
            type: common_1.BadRequestException,
            message: `Invalid format for ${match[1]}: ${match[2]}`,
            details: { type: match[1], value: match[2] },
        }),
    },
    {
        pattern: /record with id "?(.+)"? (not found|does not exist)/i,
        handler: (match) => ({
            type: common_1.NotFoundException,
            message: `Record with ID '${match[1]}' not found`,
            details: { id: match[1] },
        }),
    },
    {
        pattern: /no rows? (affected|updated|deleted)/i,
        handler: () => ({
            type: common_1.NotFoundException,
            message: "No records found to update or delete",
            details: {},
        }),
    },
];
const handleErrors = (error, context, customMessages) => {
    const logger = new common_1.Logger("ErrorHandler");
    logger.error(`Error in ${context || "Unknown context"}:`, error.stack || error);
    if (error.response && error.status) {
        throw error;
    }
    const errorDetails = {
        code: error.code || error.errno || error.sqlState,
        message: error.message || "Unknown error",
        details: error.detail || error.details,
        field: error.column,
        constraint: error.constraint,
        table: error.table,
    };
    if (errorDetails.code && DB_ERROR_CODES[errorDetails.code]) {
        const dbError = DB_ERROR_CODES[errorDetails.code];
        const customMessage = customMessages?.[errorDetails.code];
        const message = customMessage || dbError.message;
        switch (dbError.type) {
            case "UNIQUE_VIOLATION":
            case "DUPLICATE_ENTRY":
                throw new common_1.ConflictException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                    constraint: errorDetails.constraint,
                });
            case "FOREIGN_KEY_VIOLATION":
            case "FOREIGN_KEY_CONSTRAINT":
                throw new common_1.BadRequestException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                    constraint: errorDetails.constraint,
                });
            case "NOT_NULL_VIOLATION":
            case "COLUMN_CANNOT_BE_NULL":
                throw new common_1.BadRequestException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    field: errorDetails.field || errorDetails.constraint,
                    details: errorDetails.details,
                });
            case "CHECK_VIOLATION":
                throw new common_1.UnprocessableEntityException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                    constraint: errorDetails.constraint,
                });
            case "UNDEFINED_TABLE":
            case "TABLE_DOESNT_EXIST":
            case "UNDEFINED_COLUMN":
            case "UNKNOWN_COLUMN":
                throw new common_1.InternalServerErrorException({
                    message: "Database schema error",
                    code: errorDetails.code,
                    type: dbError.type,
                });
            case "CONNECTION_EXCEPTION":
            case "CONNECTION_FAILURE":
            case "CONNECTION_ERROR":
            case "TOO_MANY_CONNECTIONS":
            case "QUERY_CANCELED":
                throw new common_1.InternalServerErrorException({
                    message: "Database connection error",
                    code: errorDetails.code,
                    type: dbError.type,
                });
            case "RECORD_NOT_FOUND":
                throw new common_1.NotFoundException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                });
            case "INTEGRITY_CONSTRAINT_VIOLATION":
                throw new common_1.BadRequestException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                });
        }
    }
    for (const pattern of ERROR_PATTERNS) {
        const match = errorDetails.message.match(pattern.pattern);
        if (match) {
            const result = pattern.handler(match);
            throw new result.type({
                message: result.message,
                details: result.details,
                originalMessage: errorDetails.message,
            });
        }
    }
    if (error.name === "ValidationError" || error.errors) {
        const validationErrors = Array.isArray(error.errors)
            ? error.errors
            : Object.values(error.errors || {});
        throw new common_1.BadRequestException({
            message: "Validation failed",
            errors: validationErrors,
            details: errorDetails.details,
        });
    }
    if (error.name === "CastError") {
        throw new common_1.BadRequestException({
            message: `Invalid ${error.kind}: ${error.value}`,
            field: error.path,
            value: error.value,
            expectedType: error.kind,
        });
    }
    if (error.code === "ECONNABORTED" ||
        error.message?.includes("timeout")) {
        throw new common_1.InternalServerErrorException({
            message: "Operation timed out",
            details: errorDetails.details,
        });
    }
    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new common_1.InternalServerErrorException({
            message: "Service temporarily unavailable",
            code: error.code,
            details: errorDetails.details,
        });
    }
    if (error.message?.toLowerCase().includes("unauthorized") ||
        error.message?.toLowerCase().includes("access denied")) {
        throw new common_1.UnauthorizedException({
            message: "Access denied",
            details: errorDetails.details,
        });
    }
    if (error.message?.toLowerCase().includes("forbidden") ||
        error.message?.toLowerCase().includes("permission denied")) {
        throw new common_1.ForbiddenException({
            message: "Insufficient permissions",
            details: errorDetails.details,
        });
    }
    if (error.message?.toLowerCase().includes("not found") ||
        error.message?.toLowerCase().includes("does not exist") ||
        error.message?.toLowerCase().includes("no rows affected") ||
        error.code === "P2025" ||
        error.name === "NotFoundError") {
        throw new common_1.NotFoundException({
            message: "Resource not found",
            details: errorDetails.details,
            originalMessage: errorDetails.message,
        });
    }
    logger.warn("Unhandled error type:", {
        name: error.name,
        code: errorDetails.code,
        message: errorDetails.message,
        context,
    });
    throw new common_1.InternalServerErrorException({
        message: "An unexpected error occurred",
        ...(process.env.NODE_ENV === "development" && {
            originalError: errorDetails.message,
            code: errorDetails.code,
            details: errorDetails.details,
        }),
    });
};
exports.handleErrors = handleErrors;
const handleAsyncErrors = async (operation, context, customMessages) => {
    try {
        return await operation();
    }
    catch (error) {
        return (0, exports.handleErrors)(error, context, customMessages);
    }
};
exports.handleAsyncErrors = handleAsyncErrors;
const HandleErrors = (context, customMessages) => {
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        descriptor.value = async function (...args) {
            try {
                return await originalMethod.apply(this, args);
            }
            catch (error) {
                (0, exports.handleErrors)(error, `${target.constructor.name}.${propertyKey}`, customMessages);
            }
        };
        return descriptor;
    };
};
exports.HandleErrors = HandleErrors;
//# sourceMappingURL=handle-errors.util.js.map