import {
    BadRequestException,
    InternalServerErrorException,
    NotFoundException,
    ConflictException,
    UnprocessableEntityException,
    ForbiddenException,
    UnauthorizedException,
    Logger,
} from "@nestjs/common";

// Interface para errores estructurados
interface ErrorDetails {
    code?: string;
    message: string;
    details?: any;
    field?: string;
    constraint?: string;
    table?: string;
    column?: string;
}

// Mapeo de códigos de error PostgreSQL/MySQL
const DB_ERROR_CODES = {
    // PostgreSQL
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

    // MySQL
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

    // Códigos de error para recursos no encontrados
    P2025: {
        type: "RECORD_NOT_FOUND",
        message: "Record not found",
    },
    "23000": {
        type: "INTEGRITY_CONSTRAINT_VIOLATION",
        message: "Data integrity violation",
    },
} as const;

// Patrones de error comunes
const ERROR_PATTERNS = [
    {
        pattern:
            /duplicate key value violates unique constraint "(.+)"/i,
        handler: (match: RegExpMatchArray) => ({
            type: ConflictException,
            message: `Duplicate value found for constraint: ${match[1]}`,
            details: { constraint: match[1] },
        }),
    },
    {
        pattern: /violates foreign key constraint "(.+)"/i,
        handler: (match: RegExpMatchArray) => ({
            type: BadRequestException,
            message: `Foreign key constraint violation: ${match[1]}`,
            details: { constraint: match[1] },
        }),
    },
    {
        pattern:
            /null value in column "(.+)" violates not-null constraint/i,
        handler: (match: RegExpMatchArray) => ({
            type: BadRequestException,
            message: `Field '${match[1]}' is required`,
            details: { field: match[1] },
        }),
    },
    {
        pattern:
            /value too long for type character varying\((\d+)\)/i,
        handler: (match: RegExpMatchArray) => ({
            type: BadRequestException,
            message: `Value exceeds maximum length of ${match[1]} characters`,
            details: { maxLength: match[1] },
        }),
    },
    {
        pattern: /invalid input syntax for type (.+): "(.+)"/i,
        handler: (match: RegExpMatchArray) => ({
            type: BadRequestException,
            message: `Invalid format for ${match[1]}: ${match[2]}`,
            details: { type: match[1], value: match[2] },
        }),
    },
    {
        pattern:
            /record with id "?(.+)"? (not found|does not exist)/i,
        handler: (match: RegExpMatchArray) => ({
            type: NotFoundException,
            message: `Record with ID '${match[1]}' not found`,
            details: { id: match[1] },
        }),
    },
    {
        pattern: /no rows? (affected|updated|deleted)/i,
        handler: () => ({
            type: NotFoundException,
            message: "No records found to update or delete",
            details: {},
        }),
    },
];

/**
 * Maneja errores de forma robusta y los convierte en excepciones HTTP apropiadas
 * @param error - Error capturado
 * @param context - Contexto adicional para logging
 * @param customMessages - Mensajes personalizados para códigos específicos
 */
export const handleErrors = (
    error: any,
    context?: string,
    customMessages?: Record<string, string>
): never => {
    console.clear();
    const logger = new Logger("ErrorHandler");

    // Log del error original para debugging
    logger.error(
        `Error in ${context || "Unknown context"}:`,
        error.stack || error
    );

    // Si ya es una excepción HTTP de NestJS, la relanzamos
    if (error.response && error.status) {
        throw error;
    }

    // Crear detalles del error
    const errorDetails: ErrorDetails = {
        code: error.code || error.errno || error.sqlState,
        message: error.message || "Unknown error",
        details: error.detail || error.details,
        field: error.column,
        constraint: error.constraint,
        table: error.table,
    };

    // Manejo por código de error de base de datos
    if (errorDetails.code && DB_ERROR_CODES[errorDetails.code]) {
        const dbError = DB_ERROR_CODES[errorDetails.code];
        const customMessage = customMessages?.[errorDetails.code];

        const message = customMessage || dbError.message;

        switch (dbError.type) {
            case "UNIQUE_VIOLATION":
            case "DUPLICATE_ENTRY":
                throw new ConflictException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                    constraint: errorDetails.constraint,
                });

            case "FOREIGN_KEY_VIOLATION":
            case "FOREIGN_KEY_CONSTRAINT":
                throw new BadRequestException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                    constraint: errorDetails.constraint,
                });

            case "NOT_NULL_VIOLATION":
            case "COLUMN_CANNOT_BE_NULL":
                throw new BadRequestException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    field:
                        errorDetails.field || errorDetails.constraint,
                    details: errorDetails.details,
                });

            case "CHECK_VIOLATION":
                throw new UnprocessableEntityException({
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
                throw new InternalServerErrorException({
                    message: "Database schema error",
                    code: errorDetails.code,
                    type: dbError.type,
                });

            case "CONNECTION_EXCEPTION":
            case "CONNECTION_FAILURE":
            case "CONNECTION_ERROR":
            case "TOO_MANY_CONNECTIONS":
            case "QUERY_CANCELED":
                throw new InternalServerErrorException({
                    message: "Database connection error",
                    code: errorDetails.code,
                    type: dbError.type,
                });

            case "RECORD_NOT_FOUND":
                throw new NotFoundException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                });

            case "INTEGRITY_CONSTRAINT_VIOLATION":
                throw new BadRequestException({
                    message,
                    code: errorDetails.code,
                    type: dbError.type,
                    details: errorDetails.details,
                });
        }
    }

    // Manejo por patrones de mensaje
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

    // Manejo de errores de validación
    if (error.name === "ValidationError" || error.errors) {
        const validationErrors = Array.isArray(error.errors)
            ? error.errors
            : Object.values(error.errors || {});

        throw new BadRequestException({
            message: "Validation failed",
            errors: validationErrors,
            details: errorDetails.details,
        });
    }

    // Manejo de errores de cast/tipo
    if (error.name === "CastError") {
        throw new BadRequestException({
            message: `Invalid ${error.kind}: ${error.value}`,
            field: error.path,
            value: error.value,
            expectedType: error.kind,
        });
    }

    // Manejo de errores de timeout
    if (
        error.code === "ECONNABORTED" ||
        error.message?.includes("timeout")
    ) {
        throw new InternalServerErrorException({
            message: "Operation timed out",
            details: errorDetails.details,
        });
    }

    // Manejo de errores de conexión
    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new InternalServerErrorException({
            message: "Service temporarily unavailable",
            code: error.code,
            details: errorDetails.details,
        });
    }

    // Manejo de errores de autorización
    if (
        error.message?.toLowerCase().includes("unauthorized") ||
        error.message?.toLowerCase().includes("access denied")
    ) {
        throw new UnauthorizedException({
            message: "Access denied",
            details: errorDetails.details,
        });
    }

    // Manejo de errores de permisos
    if (
        error.message?.toLowerCase().includes("forbidden") ||
        error.message?.toLowerCase().includes("permission denied")
    ) {
        throw new ForbiddenException({
            message: "Insufficient permissions",
            details: errorDetails.details,
        });
    }

    // Manejo de errores de recurso no encontrado
    if (
        error.message?.toLowerCase().includes("not found") ||
        error.message?.toLowerCase().includes("does not exist") ||
        error.message?.toLowerCase().includes("no rows affected") ||
        error.code === "P2025" || // Prisma: Record not found
        error.name === "NotFoundError"
    ) {
        throw new NotFoundException({
            message: "Resource not found",
            details: errorDetails.details,
            originalMessage: errorDetails.message,
        });
    }

    // Log adicional para errores no manejados
    logger.warn("Unhandled error type:", {
        name: error.name,
        code: errorDetails.code,
        message: errorDetails.message,
        context,
    });

    // Error genérico como último recurso
    throw new InternalServerErrorException({
        message: "An unexpected error occurred",
        ...(process.env.NODE_ENV === "development" && {
            originalError: errorDetails.message,
            code: errorDetails.code,
            details: errorDetails.details,
        }),
    });
};

/**
 * Wrapper para manejo de errores async/await
 * @param operation - Función async a ejecutar
 * @param context - Contexto para logging
 * @param customMessages - Mensajes personalizados
 */
export const handleAsyncErrors = async <T>(
    operation: () => Promise<T>,
    context?: string,
    customMessages?: Record<string, string>
): Promise<T> => {
    try {
        return await operation();
    } catch (error) {
        return handleErrors(error, context, customMessages);
    }
};

/**
 * Decorator para manejo automático de errores en métodos de clase
 */
export const HandleErrors = (
    context?: string,
    customMessages?: Record<string, string>
) => {
    return function (
        target: any,
        propertyKey: string,
        descriptor: PropertyDescriptor
    ) {
        const originalMethod = descriptor.value;

        descriptor.value = async function (...args: any[]) {
            try {
                return await originalMethod.apply(this, args);
            } catch (error) {
                handleErrors(
                    error,
                    `${target.constructor.name}.${propertyKey}`,
                    customMessages
                );
            }
        };

        return descriptor;
    };
};
