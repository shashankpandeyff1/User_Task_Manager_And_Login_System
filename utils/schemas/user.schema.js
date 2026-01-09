import Joi from "joi";
export let SignUpSchema = Joi.object({
  username: Joi.string().min(5).max(15).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(20),
});
export let LoginSchema = Joi.object({
  username: Joi.string().min(5).max(15).required(),
  password: Joi.string().min(8).max(20),
});
