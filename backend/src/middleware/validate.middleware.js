
import Joi from 'joi';

export const objectId = Joi.string().hex().length(24);

export const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      convert: true
    });

   if (error) {
    const errors = error.details.map((detail) => detail.message);

    return res.status(400).json({
        message: "Validation failed",
        details: errors
    });
}

    if (property === 'body') {
      req.body = value;
    } else if (property === 'params') {
      req.params = value;
    }

    next();
  };
};

export default validate;
