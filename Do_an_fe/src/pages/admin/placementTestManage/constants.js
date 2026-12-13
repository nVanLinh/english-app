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
    title: "Tiêu đề",
    dataIndex: "title",
    key: "title",
    width: 200,
    ellipsis: true,
  },
  {
    title: "Mô tả",
    dataIndex: "description",
    key: "description",
    width: 250,
    ellipsis: true,
    render: (text) => text || "Không có mô tả",
  },
  {
    title: "Số câu hỏi",
    dataIndex: "total_questions",
    key: "total_questions",
    width: 120,
  },
  {
    title: "Thời gian (phút)",
    dataIndex: "time_limit",
    key: "time_limit",
    width: 130,
  },
  // {
  //   title: "Điểm đạt",
  //   dataIndex: "passing_score",
  //   key: "passing_score",
  //   width: 100,
  //   render: (text) => `${text}%`,
  // },
  {
    title: "Trạng thái",
    dataIndex: "is_active",
    key: "is_active",
    width: 100,
    render: (isActive) => (
      <span style={{ color: isActive ? "#52c41a" : "#ff4d4f" }}>
        {isActive ? "Hoạt động" : "Tạm dừng"}
      </span>
    ),
  },
];
