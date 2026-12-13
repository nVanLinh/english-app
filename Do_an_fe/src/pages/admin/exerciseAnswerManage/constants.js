import { Tag, Typography } from "antd";
const { Text } = Typography;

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
    title: "Học viên",
    dataIndex: "user_name",
    key: "user_name",
    render: (text, record) => (
      <div>
        <div style={{ fontWeight: 'bold' }}>{text || record.user_username || "-"}</div>
        {record.user_username && text && (
          <div style={{ fontSize: '12px', color: '#666' }}>@{record.user_username}</div>
        )}
      </div>
    ),
  },
  {
    title: "Câu hỏi",
    dataIndex: "question_text",
    key: "question_text",
    render: (text, record) => (
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
          {text || "-"}
        </div>
        {record.exercise_title && (
          <div style={{ fontSize: '12px', color: '#666' }}>
            Bài tập: {record.exercise_title}
          </div>
        )}
      </div>
    ),
    ellipsis: true,
  },
  {
    title: "Đáp án",
    dataIndex: "answer_text",
    key: "answer_text",
    render: (text) => <Text>{text || "-"}</Text>,
    ellipsis: true,
  },
  {
    title: "Đúng/Sai / Trạng thái",
    dataIndex: "is_correct",
    key: "is_correct",
    render: (value, record) => {
      if (record.review_status === "pending") {
        return <Tag color="gold">Chờ chấm</Tag>;
      }
      if (record.review_status === "reviewed") {
        return <Tag color="green">Đã chấm ({record.score ?? "-"}đ)</Tag>;
      }
      return value === true ? (
        <Tag color="green">Đúng</Tag>
      ) : value === false ? (
        <Tag color="red">Sai</Tag>
      ) : (
        <Tag color="default">Chưa xác định</Tag>
      );
    },
  },
  {
    title: "Nộp vào lúc",
    dataIndex: "submitted_at",
    key: "submitted_at",
    render: (time) => (time ? new Date(time).toLocaleString("vi-VN") : "-"),
  },
];
