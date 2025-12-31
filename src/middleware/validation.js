/**
 * Validation Middleware
 * 
 * Provides validation for API request data to ensure data integrity
 * before processing. Uses custom validators for different scenarios.
 */

/**
 * Validate article creation/update data
 */
const validateArticle = (req, res, next) => {
  const { title, url, content, author, publishedDate, imageUrl } = req.body;
  const errors = [];

  // Title validation
  if (!title || typeof title !== 'string') {
    errors.push({
      field: 'title',
      message: 'Title is required and must be a string'
    });
  } else if (title.trim().length < 3) {
    errors.push({
      field: 'title',
      message: 'Title must be at least 3 characters long'
    });
  } else if (title.length > 500) {
    errors.push({
      field: 'title',
      message: 'Title cannot exceed 500 characters'
    });
  }

  // URL validation (required for POST, optional for PUT)
  if (req.method === 'POST' && !url) {
    errors.push({
      field: 'url',
      message: 'URL is required'
    });
  }

  if (url) {
    if (typeof url !== 'string') {
      errors.push({
        field: 'url',
        message: 'URL must be a string'
      });
    } else if (!/^https?:\/\/.+/.test(url)) {
      errors.push({
        field: 'url',
        message: 'URL must be a valid HTTP/HTTPS URL'
      });
    }
  }

  // Content validation (optional but must be string)
  if (content !== undefined && typeof content !== 'string') {
    errors.push({
      field: 'content',
      message: 'Content must be a string'
    });
  }

  // Author validation (optional but must be string)
  if (author !== undefined && typeof author !== 'string') {
    errors.push({
      field: 'author',
      message: 'Author must be a string'
    });
  }

  // Published date validation (optional but must be valid date)
  if (publishedDate !== undefined) {
    const date = new Date(publishedDate);
    if (isNaN(date.getTime())) {
      errors.push({
        field: 'publishedDate',
        message: 'Published date must be a valid date'
      });
    }
  }

  // Image URL validation (optional but must be valid URL)
  if (imageUrl !== undefined && imageUrl !== null) {
    if (typeof imageUrl !== 'string') {
      errors.push({
        field: 'imageUrl',
        message: 'Image URL must be a string'
      });
    } else if (imageUrl && !/^https?:\/\/.+/.test(imageUrl)) {
      errors.push({
        field: 'imageUrl',
        message: 'Image URL must be a valid HTTP/HTTPS URL'
      });
    }
  }

  // If there are validation errors, return 400
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }

  next();
};

/**
 * Validate MongoDB ObjectId
 */
const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  
  // MongoDB ObjectId is 24 hex characters
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid article ID format',
      message: 'ID must be a valid MongoDB ObjectId'
    });
  }

  next();
};

/**
 * Validate query parameters for pagination and filtering
 */
const validateQueryParams = (req, res, next) => {
  const errors = [];

  // Validate page
  if (req.query.page !== undefined) {
    const page = parseInt(req.query.page);
    if (isNaN(page) || page < 1) {
      errors.push({
        field: 'page',
        message: 'Page must be a positive integer'
      });
    }
  }

  // Validate limit
  if (req.query.limit !== undefined) {
    const limit = parseInt(req.query.limit);
    if (isNaN(limit) || limit < 1 || limit > 100) {
      errors.push({
        field: 'limit',
        message: 'Limit must be between 1 and 100'
      });
    }
  }

  // Validate sort
  if (req.query.sort !== undefined) {
    const validSortFields = [
      'title', '-title',
      'author', '-author',
      'publishedDate', '-publishedDate',
      'scrapedAt', '-scrapedAt',
      'createdAt', '-createdAt',
      'updatedAt', '-updatedAt'
    ];
    
    if (!validSortFields.includes(req.query.sort)) {
      errors.push({
        field: 'sort',
        message: `Sort must be one of: ${validSortFields.join(', ')}`
      });
    }
  }

  // Validate dateFrom and dateTo
  if (req.query.dateFrom !== undefined) {
    const date = new Date(req.query.dateFrom);
    if (isNaN(date.getTime())) {
      errors.push({
        field: 'dateFrom',
        message: 'dateFrom must be a valid date'
      });
    }
  }

  if (req.query.dateTo !== undefined) {
    const date = new Date(req.query.dateTo);
    if (isNaN(date.getTime())) {
      errors.push({
        field: 'dateTo',
        message: 'dateTo must be a valid date'
      });
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Invalid query parameters',
      details: errors
    });
  }

  next();
};

module.exports = {
  validateArticle,
  validateObjectId,
  validateQueryParams
};
