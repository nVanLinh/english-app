import { Tag, Typography, Image } from "antd";
import { truncateText } from "../../../utils/textUtils";
const { Text } = Typography;

export const newsColumns = [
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
  },
  {
    title: "Slug",
    dataIndex: "slug",
    key: "slug",
  },
  {
    title: "Tóm tắt",
    dataIndex: "summary",
    key: "summary",
    render: (summary) => truncateText(summary, 80),
    ellipsis: true,
  },
  {
    title: "Hình ảnh",
    dataIndex: "thumbnail_url",
    key: "thumbnail_url",
    render: (url) => url ? <Image src={url} alt="thumbnail" width={60} /> : <Text type="secondary">No image</Text>,
  },
  {
    title: "Trạng thái",
    dataIndex: "is_published",
    key: "is_published",
    align: "center",
    render: (val) => (
      <Tag color={val ? "green" : "red"}>
        {val ? "Đã xuất bản" : "Nháp"}
      </Tag>
    ),
  },
];
