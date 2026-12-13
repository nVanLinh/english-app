/**
 * Trims whitespace from string values in form data
 * @param {Object} formData - The form data object
 * @param {Array} fieldsToTrim - Array of field names to trim (optional, trims all string fields if not provided)
 * @returns {Object} - Form data with trimmed string values
 */
export const trimFormData = (formData, fieldsToTrim = null) => {
  const trimmedData = { ...formData };
  
  // If specific fields are provided, only trim those
  if (fieldsToTrim && Array.isArray(fieldsToTrim)) {
    fieldsToTrim.forEach(field => {
      if (trimmedData[field] && typeof trimmedData[field] === 'string') {
        trimmedData[field] = trimmedData[field].trim();
      }
    });
  } else {
    // Trim all string fields
    Object.keys(trimmedData).forEach(key => {
      if (trimmedData[key] && typeof trimmedData[key] === 'string') {
        trimmedData[key] = trimmedData[key].trim();
      }
    });
  }
  
  return trimmedData;
};

/**
 * Common fields that should be trimmed in admin forms
 */
export const COMMON_TRIM_FIELDS = [
  'title',
  'name', 
  'fullname',
  'username',
  'email',
  'content',
  'question_text',
  'correct_answer',
  'explanation',
  'audio_url',
  'video_url',
  'thumbnail_url',
  'tag',
  'slug',
  'summary',
  'front_text',
  'back_text',
  'vocabulary_set_name',
  'description'
];

/**
 * Trims common form fields automatically
 * @param {Object} formData - The form data object
 * @returns {Object} - Form data with trimmed common fields
 */
export const trimCommonFields = (formData) => {
  return trimFormData(formData, COMMON_TRIM_FIELDS);
};
