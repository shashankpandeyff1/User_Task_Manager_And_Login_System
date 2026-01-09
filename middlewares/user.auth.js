import Joi from "joi";
export const authUser = async (req, res, next) => {
  try {
    let rSchema = Joi.object({
      username: Joi.string().min(5).max(15).required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(8).max(20),
    });
    let { error } = rSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify your credentials accordingly",
          errors: msgs,
        });
    }
    return next();
  } catch (e) {
    console.log(`ae:${e}`);
    res.status(500).json({ server_response: "sign up failed*" });
  }
};
export const authLoginUser = async (req, res, next) => {
  try {
    let rSchema = Joi.object({
      username: Joi.string().min(5).max(15).required(),
      password: Joi.string().min(8).max(20),
    });
    let { error } = rSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify your credentials accordingly",
          errors: msgs,
        });
    }
    return next();
  } catch (e) {
    console.log(`le:${e}`);
    res.status(500).json({ server_response: "login failed*" });
  }
};
export const validateTaskData = async (req, res, next) => {
  try {
    let rSchema = Joi.object({
      title: Joi.string().min(5).max(50).required(),
      description: Joi.string().min(20).max(500),
      status: Joi.string().valid("active", "inactive").required(),
    });
    let { error } = rSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify task details accordingly",
          errors: msgs,
        });
    }
    return next();
  } catch (e) {
    console.log(`le:${e}`);
    res.status(500).json({ server_response: "task add operation failed*" });
  }
};
export const validateUpdateData = async (req, res, next) => {
  try {
    let rSchema = Joi.object({
      title: Joi.string().min(5).max(50).required(),
      description: Joi.string().min(20).max(500),
      status: Joi.string().valid("active", "inactive").required(),
      updatedAt: Joi.optional(),
    });
    let { error } = rSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify task details accordingly",
          errors: msgs,
        });
    }
    return next();
  } catch (e) {
    console.log(`le:${e}`);
    res.status(500).json({ server_response: "task add operation failed*" });
  }
};
export const requireRole = (allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ server_response: "Access denied" });
  }
  next();
};
