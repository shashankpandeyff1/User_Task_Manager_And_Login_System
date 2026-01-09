import Joi from "joi";
export let TaskAddSchema = Joi.object({
  title: Joi.string().min(5).max(50).required(),
  description: Joi.string().min(20).max(500),
  status: Joi.string().valid("active", "inactive").required(),
});
export let TaskUpdateSchema = Joi.object({
  title: Joi.string().min(5).max(50).required(),
  description: Joi.string().min(20).max(500),
  status: Joi.string().valid("active", "inactive").required(),
  updatedAt: Joi.optional(),
});
