import { Typography, Tag } from "antd";
import { getLevelDisplayName, getLevelTagColor } from "../../../utils/levelUtils";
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
    dataIndex: ["User", "fullname"],
    key: "user_name",
    width: 150,
    render: (_, record) => <Text strong>{record.User?.fullname || "-"}</Text>
  },
  {
    title: "Email",
    dataIndex: ["User", "email"],
    key: "user_email",
    width: 200,
    ellipsis: true,
    render: (_, record) => record.User?.email || "-"
  },
  {
    title: "Bài test",
    dataIndex: ["PlacementTest", "title"],
    key: "test_title",
    width: 200,
    ellipsis: true,
    render: (_, record) => record.PlacementTest?.title || "-"
  },
  {
    title: "Điểm số",
    dataIndex: "score",
    key: "score",
    width: 100,
    align: "center",
    render: (score) => (
      <Tag color={score >= 80 ? "green" : score >= 60 ? "blue" : score >= 40 ? "orange" : "red"}>
        {score ?? 0}%
      </Tag>
    ),
    sorter: (a, b) => a.score - b.score,
  },
  {
    title: "Kết quả CEFR",
    dataIndex: "determined_level",
    key: "determined_level",
    width: 150,
    align: "center",
    render: (determined_level) => (
      <Tag color={getLevelTagColor(determined_level)}>
        {getLevelDisplayName(determined_level)}
      </Tag>
    )
  },
  {
    title: "Bài Viết",
    dataIndex: "review_status",
    key: "review_status",
    width: 130,
    align: "center",
    render: (status) => {
      if (status === "reviewed") return <Tag color="green">Đã chấm ({status})</Tag>;
      if (status === "pending") return <Tag color="gold">Chờ chấm</Tag>;
      return <Tag color="default">Không có</Tag>;
    }
  },
  {
    title: "Thời gian làm bài",
    dataIndex: "time_taken",
    key: "time_taken",
    width: 120,
    align: "center",
    render: (time) => {
      if (!time) return "-";
      const minutes = Math.floor(time / 60);
      const seconds = time % 60;
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  },
  {
    title: "Ngày làm bài",
    dataIndex: "completed_at",
    key: "completed_at",
    width: 120,
    align: "center",
    render: (date) => new Date(date).toLocaleDateString('vi-VN'),
    sorter: (a, b) => new Date(a.completed_at) - new Date(b.completed_at),
  },
];
