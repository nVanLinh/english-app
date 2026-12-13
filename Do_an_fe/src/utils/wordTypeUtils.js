// Mapping loại từ: tiếng Anh -> tiếng Việt
const wordTypeToVietnamese = {
  'noun': 'Danh từ',
  'verb': 'Động từ',
  'adjective': 'Tính từ',
  'adverb': 'Trạng từ',
  'pronoun': 'Đại từ',
  'preposition': 'Giới từ',
  'conjunction': 'Liên từ',
  'interjection': 'Thán từ',
  'compound_noun': 'Cụm danh từ'
};

/**
 * Chuyển đổi loại từ từ tiếng Anh sang tiếng Việt
 * @param {string} wordType - Loại từ tiếng Anh (noun, verb, etc.)
 * @returns {string} - Loại từ tiếng Việt hoặc giá trị gốc nếu không tìm thấy
 */
export const getWordTypeInVietnamese = (wordType) => {
  if (!wordType) return null;
  
  const normalized = wordType.toString().trim().toLowerCase();
  return wordTypeToVietnamese[normalized] || wordType;
};

