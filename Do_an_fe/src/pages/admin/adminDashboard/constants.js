import { BookOutlined, CheckCircleOutlined, ClockCircleOutlined, DollarOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Tag, Typography } from "antd";

const { Text } = Typography;

export const activityColumns = [
  {
    title: "Hoạt động",
    key: "activity",
    render: (_, record) => (
      <div style={{ display: "flex", alignItems: "center" }}>
        <Avatar
          icon={
            record.type === "user" ? (
              <UserOutlined />
            ) : record.type === "course" ? (
              <BookOutlined />
            ) : record.type === "payment" ? (
              <DollarOutlined />
            ) : (
              <CheckCircleOutlined />
            )
          }
          style={{
            backgroundColor:
              record.status === "new"
                ? "#52c41a"
                : record.status === "pending"
                  ? "#fa8c16"
                  : record.status === "success"
                    ? "#1890ff"
                    : "#722ed1",
            marginRight: "12px",
          }}
        />
        <div>
          <Text strong>{record.title}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: "14px" }}>
            {record.description}
          </Text>
        </div>
      </div>
    ),
  },
  {
    title: "Thời gian",
    dataIndex: "time",
    key: "time",
    render: (time) => (
      <div style={{ display: "flex", alignItems: "center" }}>
        <ClockCircleOutlined style={{ marginRight: "4px" }} />
        <Text type="secondary">{time}</Text>
      </div>
    ),
  },
];

export const courseColumns = [
  {
    title: "Khóa học",
    dataIndex: "title",
    key: "title",
    render: (title) => <Text strong>{title}</Text>,
  },
  {
    title: "Học viên",
    dataIndex: "students",
    key: "students",
    render: (students) => (
      <div style={{ display: "flex", alignItems: "center" }}>
        <UserOutlined style={{ marginRight: "4px" }} />
        <Text>{students}</Text>
      </div>
    ),
  },
  {
    title: "Doanh thu",
    dataIndex: "revenue",
    key: "revenue",
    render: (revenue) => (
      <Text strong style={{ color: "#52c41a" }}>
        ${revenue.toLocaleString()}
      </Text>
    ),
  },
  {
    title: "Đánh giá",
    dataIndex: "rating",
    key: "rating",
    render: (rating) => <Tag color="gold">⭐ {rating}</Tag>,
  },
];

export const flashcardColumns = [
  {
    title: "Chủ đề",
    dataIndex: "topic",
    key: "topic",
    render: (topic) => <Text strong>{topic}</Text>,
  },
  {
    title: "Số thẻ",
    dataIndex: "cards",
    key: "cards",
    render: (cards) => <Tag color="blue">{cards} thẻ</Tag>,
  },
  {
    title: "Người học",
    dataIndex: "learners",
    key: "learners",
    render: (learners) => (
      <div style={{ display: "flex", alignItems: "center" }}>
        <UserOutlined style={{ marginRight: "4px" }} />
        <Text>{learners}</Text>
      </div>
    ),
  },
];