// Request validation middleware
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }
    next();
  };
};

// Example schema (you can expand this with Joi later)
const taskSchema = {
  title: {
    type: 'string',
    required: true,
    maxLength: 100
  },
  description: {
    type: 'string',
    required: false,
    maxLength: 500
  },
  status: {
    type: 'string',
    enum: ['pending', 'in-progress', 'completed']
  },
  priority: {
    type: 'string',
    enum: ['low', 'medium', 'high']
  }
};

module.exports = {
  validateRequest,
  taskSchema
};