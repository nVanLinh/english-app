/**
 * Utility functions for CEFR level checking (a1 < a2 < b1 < b2)
 */

export const CEFR_LEVELS = ['a1', 'a2', 'b1', 'b2'];

const LEGACY_MAP = {
  beginner: 'a1',
  intermediate: 'b1',
  advanced: 'b2',
};

export const normalizeLevelKey = (level) => {
  if (!level) return '';
  const key = level.toString().trim().toLowerCase();
  return LEGACY_MAP[key] || key;
};

const LEVEL_HIERARCHY = {
  a1: 1,
  a2: 2,
  b1: 3,
  b2: 4,
};

export const canAccessCourse = (userLevel, courseLevel) => {
  if (!userLevel || !courseLevel) return false;
  const userLevelValue = LEVEL_HIERARCHY[normalizeLevelKey(userLevel)];
  const courseLevelValue = LEVEL_HIERARCHY[normalizeLevelKey(courseLevel)];
  if (!userLevelValue || !courseLevelValue) return false;
  return userLevelValue >= courseLevelValue;
};

export const getLevelDisplayName = (level) => {
  const key = normalizeLevelKey(level);
  const levelMap = {
    a1: 'A1 (Sơ cấp)',
    a2: 'A2 (Sơ trung cấp)',
    b1: 'B1 (Trung cấp)',
    b2: 'B2 (Trung cao cấp)',
  };
  return levelMap[key] || level;
};

export const getLevelShortName = (level) => {
  const key = normalizeLevelKey(level);
  const map = { a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2' };
  return map[key] || (level ? String(level).toUpperCase() : '');
};

export const getLevelTagColor = (level) => {
  const key = normalizeLevelKey(level);
  const colorMap = {
    a1: 'green',
    a2: 'cyan',
    b1: 'blue',
    b2: 'purple',
  };
  return colorMap[key] || 'default';
};

export const getLevelHexColor = (level) => {
  const key = normalizeLevelKey(level);
  const colorMap = {
    a1: '#52c41a',
    a2: '#13c2c2',
    b1: '#1890ff',
    b2: '#722ed1',
  };
  return colorMap[key] || '#1890ff';
};

export const getLevelAccessDescription = (userLevel) => {
  const key = normalizeLevelKey(userLevel);
  const descriptions = {
    a1: 'Bạn có thể truy cập các khóa học trình độ A1',
    a2: 'Bạn có thể truy cập các khóa học trình độ A1 và A2',
    b1: 'Bạn có thể truy cập các khóa học trình độ A1, A2 và B1',
    b2: 'Bạn có thể truy cập tất cả các khóa học (A1, A2, B1, B2)',
  };
  return descriptions[key] || 'Không xác định được quyền truy cập';
};

export const countWords = (text = '') => {
  const trimmed = text.toString().trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
};

export const clampTextByWords = (text = '', maxWords = 200) => {
  const raw = text.toString();
  const words = raw.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return raw;
  return words.slice(0, maxWords).join(' ');
};

export const extractYoutubeId = (url = '') => {
  if (!url) return null;
  try {
    if (url.includes('youtube.com/embed/')) {
      return url.split('youtube.com/embed/')[1]?.split(/[?&]/)[0] || null;
    }
    if (url.includes('watch?v=')) {
      return new URL(url).searchParams.get('v');
    }
    if (url.includes('youtu.be/')) {
      return url.split('youtu.be/')[1]?.split(/[?&]/)[0] || null;
    }
    return null;
  } catch {
    return null;
  }
};
