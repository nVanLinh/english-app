export const baseColumns = [
  {
    title: "STT",
    key: "index",
    render: (_, __, index) => index + 1,
    width: 60,
    fixed: "left",
    align: "center"
  },
  {
    title: "Tên bài tập",
    dataIndex: "title",
    key: "title",
  },
  {
    title: "Bài học",
    dataIndex: "lesson_title",
    key: "lesson_title",
  },
  {
    title: "Dạng bài",
    dataIndex: "type",
    key: "type",
    render: (type) => {
      const typeMap = {
        multiple_choice: "Trắc nghiệm",
        fill_blank: "Điền vào chỗ trống",
      };
      return typeMap[type] || type; // nếu không map được thì hiển thị nguyên giá trị
    },
  },
];
