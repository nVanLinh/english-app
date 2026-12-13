import { Typography, Tag } from "antd";
import { formatCourseDescription } from "../../../utils/textUtils";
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
    title: "Tên khóa học",
    dataIndex: "title",
    key: "title",
  },
  {
    title: "Giá",
    dataIndex: "price",
    key: "price",
    render: (price) =>
      price ? (
        <Text strong style={{ color: "#52c41a" }}>
          {Number(price).toLocaleString()} VND
        </Text>
      ) : (
        <Text>0 VND</Text>
      ),
  },
  {
    title: "Cấp độ",
    dataIndex: "level",
    key: "level",
    render: (level) => (
      <Tag color={getLevelTagColor(level)}>{getLevelDisplayName(level)}</Tag>
    ),
  },
  {
    title: "Số thứ tự",
    dataIndex: "order_number",
    key: "order_number",
    render: (orderNumber) => (
      <Text strong style={{ color: "#fa8c16" }}>
        {orderNumber || 1}
      </Text>
    ),
    align: "center",
    width: 100,
  },
  {
    title: "Tổng số bài học",
    dataIndex: "total_lessons",
    key: "total_lessons",
    align: "center",
  },
  {
    title: "Số học viên",
    dataIndex: "enrollment_count",
    key: "enrollment_count",
    render: (count) => (
      <Text strong style={{ color: "#1890ff" }}>
        {count || 0}
      </Text>
    ),
    align: "center",
    width: 100,
  },
  {
    title: "Mô tả",
    dataIndex: "description",
    key: "description",
    render: (description) => formatCourseDescription(description, 80),
    ellipsis: true,
  },
];
