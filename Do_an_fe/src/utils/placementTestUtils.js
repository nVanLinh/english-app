// Utility functions for placement test sections

export const SECTION_CONFIG = {
  grammar_basic: {
    title: "Phần 1: Ngữ pháp & Từ vựng cơ bản",
    description: "Các câu hỏi về ngữ pháp và từ vựng cơ bản (Câu 1-8)",
    color: "#1890ff"
  },
  reading_short: {
    title: "Phần 2: Đọc hiểu ngắn", 
    description: "Các câu hỏi đọc hiểu đoạn văn ngắn (Câu 9-12)",
    color: "#52c41a"
  },
  grammar_advanced: {
    title: "Phần 3: Ngữ pháp nâng cao",
    description: "Các câu hỏi về ngữ pháp nâng cao hơn (Câu 13-17)",
    color: "#faad14"
  },
  vocabulary_advanced: {
    title: "Phần 4: Từ vựng và cấu trúc nâng cao",
    description: "Các câu hỏi về từ vựng và cấu trúc nâng cao (Câu 18-20)",
    color: "#f5222d"
  }
};

export const getSectionInfo = (sectionKey) => {
  return SECTION_CONFIG[sectionKey] || {
    title: "Câu hỏi chung",
    description: "",
    color: "#8c8c8c"
  };
};

export const getSectionOptions = () => {
  return Object.entries(SECTION_CONFIG).map(([key, config]) => ({
    value: key,
    label: config.title
  }));
};
