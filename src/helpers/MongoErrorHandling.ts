import { Error as MongooseError } from "mongoose";
import { MongoError, MongoBulkWriteError } from "mongodb";
import { ErrorHandler } from "./ErrorHandler.js";

interface DuplicateKeyError extends MongoError, MongoBulkWriteError {
  keyValue: Record<string, unknown>;
}

class MongooseErrorUtils {
  static handleDuplicateKeyError(error: DuplicateKeyError): string {
    console.log(error);
    const field = error?.keyValue && Object.keys(error?.keyValue)[0];
    if (!field) {
      return error.message;
    }
    const value = error.keyValue[field];
    const fieldName = field === "phone" ? "Mobile Number" : field;
    return `${fieldName} ${value ? value + " " : ""}already exists.`;
  }

  static handleValidationError(error: MongooseError.ValidationError): string {
    const errors = Object.values(error.errors).map(
      (e: MongooseError.ValidatorError | MongooseError.CastError) => {
        if ("message" in e) {
          return e.message;
        }
        return "Unknown error";
      }
    );
    return `Validation Error: ${errors.join(", ")}`;
  }

  static handleMongooseError(
    error: MongooseError & MongoError,
    message?: string
  ) {
    let errorMessage: string;
    let returnError: boolean = false;
    switch (error.code) {
      case 11000:
        errorMessage = MongooseErrorUtils.handleDuplicateKeyError(
          error as DuplicateKeyError
        );
        returnError = true;
        break;
      default:
        if (error.name === "ValidationError") {
          errorMessage = MongooseErrorUtils.handleValidationError(
            error as unknown as MongooseError.ValidationError
          );
        } else {
          errorMessage =
            "An unknown error occurred while processing the request.";
        }
    }

    if (returnError) {
      return new ErrorHandler().UserInputError(message || errorMessage);
    }
    return new Error(errorMessage);
  }
}

export default MongooseErrorUtils;
