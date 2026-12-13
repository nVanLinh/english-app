import { Tag } from "antd";

const SKILL_MAP = {
  listening: { label: "Nghe", color: "blue" },
  reading: { label: "Đọc", color: "green" },
  writing: { label: "Viết", color: "purple" },
};

const TYPE_MAP = {
  multiple_choice: { label: "Trắc nghiệm", color: "geekblue" },
  fill_blank: { label: "Điền chỗ trống", color: "cyan" },
  writing: { label: "Viết đoạn văn", color: "magenta" },
};

export const baseColumns = [
  {
    title: "STT",
    key: "index",
    render: (_, __, index) => index + 1,
    width: 60,
    fixed: "left",
    align: "center",
  },
  {
    title: "Câu hỏi",
    dataIndex: "question_text",
    key: "question_text",
    width: 280,
    ellipsis: true,
    render: (text) => text || "Không có câu hỏi",
  },
  {
    title: "Bài test",
    dataIndex: "placement_test_title",
    key: "placement_test_title",
    width: 180,
    ellipsis: true,
  },
  {
    title: "Kỹ năng",
    dataIndex: "skill",
    key: "skill",
    width: 100,
    align: "center",
    render: (skill) => {
      const cfg = SKILL_MAP[skill] || { label: skill || "Đọc", color: "default" };
      return <Tag color={cfg.color}>{cfg.label}</Tag>;
    },
  },
  {
    title: "Loại câu hỏi",
    dataIndex: "question_type",
    key: "question_type",
    width: 140,
    align: "center",
    render: (qt) => {
      const cfg = TYPE_MAP[qt] || { label: qt || "Trắc nghiệm", color: "default" };
      return <Tag color={cfg.color}>{cfg.label}</Tag>;
    },
  },
  {
    title: "Thứ tự",
    dataIndex: "order_index",
    key: "order_index",
    align: "center",
    render: (order_index) => {
      return (
        <Tag color="blue">
          {order_index}
        </Tag>
      );
    },
  },
  {
    title: "Tùy chọn",
    dataIndex: "options",
    key: "options",
    width: 200,
    ellipsis: true,
    render: (options) => {
      if (!options) return "-";
      try {
        const opts = typeof options === "string" ? JSON.parse(options) : options;
        
        // Nếu là Array (format mới)
        if (Array.isArray(opts)) {
          return opts.map((option, index) => 
            `${String.fromCharCode(65 + index)}: ${option}`
          ).join(", ");
        }
        
        // Nếu là Object (format cũ)
        if (typeof opts === 'object') {
          return Object.entries(opts).map(([key, value]) => `${key}: ${value}`).join(", ");
        }
        
        return "-";
      } catch (err) {
        return "-";
      }
    },
  },
  {
    title: "Đáp án",
    dataIndex: "correct_answer",
    key: "correct_answer",
    width: 150,
    ellipsis: true,
  },
  {
    title: "Giải thích",
    dataIndex: "explanation",
    key: "explanation",
    width: 200,
    ellipsis: true,
    render: (text) => text || "Không có giải thích",
  },
];
