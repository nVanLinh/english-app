/**
 * Các hàm tiện ích để định dạng và cắt ngắn văn bản
 */

/**
 * Cắt ngắn văn bản đến độ dài chỉ định và thêm dấu 3 chấm
 * @param {string} text - Văn bản cần cắt ngắn
 * @param {number} maxLength - Độ dài tối đa của văn bản
 * @param {string} suffix - Hậu tố cần thêm (mặc định: "...")
 * @returns {string} Văn bản đã cắt ngắn với dấu 3 chấm
 */
export const truncateText = (text, maxLength = 100, suffix = "...") => {
  if (!text || typeof text !== 'string') return '';
  
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength).trim() + suffix;
};

/**
 * Định dạng mô tả khóa học để hiển thị trong bảng admin
 * @param {string} description - Mô tả khóa học
 * @param {number} maxLength - Độ dài tối đa (mặc định: 80)
 * @returns {string} Mô tả đã được định dạng
 */
export const formatCourseDescription = (description, maxLength = 80) => {
  return truncateText(description, maxLength);
};

/**
 * Chuyển đổi text có xuống dòng thành JSX với <br> tags
 * @param {string} text - Văn bản có chứa ký tự xuống dòng
 * @returns {JSX.Element} JSX element với line breaks
 */
export const formatTextWithLineBreaks = (text) => {
  if (!text) return '';
  
  return text.split('\n').map((line, index) => (
    <span key={index}>
      {line}
      {index < text.split('\n').length - 1 && <br />}
    </span>
  ));
};

/**
 * Chuyển đổi text có xuống dòng thành HTML string với <br> tags
 * @param {string} text - Văn bản có chứa ký tự xuống dòng
 * @returns {string} HTML string với <br> tags
 */
export const formatTextWithLineBreaksHTML = (text) => {
  if (!text) return '';
  
  return text.replace(/\n/g, '<br>');
};
