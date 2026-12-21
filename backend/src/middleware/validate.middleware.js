
export const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      convert: true
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);

      const validationError = new Error("Validation failed");
      validationError.statusCode = 400;
      validationError.details = errors;

      return next(validationError);
    }

    req[property] = value;

    next();
  };
};
