import { Tag, Typography } from "antd";
import { truncateText } from "../../../utils/textUtils";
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
    title: "Thứ tự",
    dataIndex: "sort_order",
    key: "sort_order",
    width: 80,
    align: "center",
    sorter: (a, b) => {
      // sắp xếp đúng theo giá trị số, số nhỏ lên trước, null xuống dưới
      const aNum = typeof a.sort_order === "number" ? a.sort_order : Infinity;
      const bNum = typeof b.sort_order === "number" ? b.sort_order : Infinity;
      return aNum - bNum;
    },
    render: (sort_order) => (
      <Tag color={"blue"}>
        {typeof sort_order === "number" ? sort_order : "Auto"}
      </Tag>
    ),
  },
  {
    title: "Tiêu đề bài học",
    dataIndex: "title",
    key: "title",
  },
  {
    title: "Khóa học",
    dataIndex: "course_title",
    key: "course_title",
    render: (course_title) => (
      <Tag color="green">{course_title}</Tag>
    ),
  },
  {
    title: "Video URL",
    dataIndex: "video_url",
    key: "video_url",
    ellipsis: true,
    render: (url) =>
      url ? (
        <a href={url} target="_blank" rel="noopener noreferrer">
          Xem video
        </a>
      ) : (
        <Text type="secondary">-</Text>
      ),
  },
  {
    title: "Nội dung",
    dataIndex: "content",
    key: "content",
    render: (content) => truncateText(content, 80),
    ellipsis: true,
  },
  
];
