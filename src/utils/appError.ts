export interface ValidationFieldError {
  field: string;
  message: string;
}

export class AppError extends Error {
  statusCode: number;
  errors?: ValidationFieldError[];

  constructor(
    statusCode: number,
    message: string,
    errors?: ValidationFieldError[],
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
