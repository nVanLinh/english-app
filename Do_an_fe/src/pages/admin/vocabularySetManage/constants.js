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
    title: "Tên bộ từ vựng",
    dataIndex: "title",
    key: "title",
  },
  {
    title: "Tổng số từ",
    dataIndex: "total_words",
    key: "total_words",
    align: "center",
    render: (val) => <Text strong>{val}</Text>,
  },
];
