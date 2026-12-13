import { Drawer, Descriptions, Tag, Image } from "antd";

export default function ViewNewsPage({ open, onClose, news }) {
  return (
    <Drawer
      title="Chi tiết tin tức"
      width={600}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {news && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Tiêu đề">
            {news.title}
          </Descriptions.Item>

          <Descriptions.Item label="Slug">
            {news.slug || "—"}
          </Descriptions.Item>

          <Descriptions.Item label="Tóm tắt">
            {news.summary || "—"}
          </Descriptions.Item>

          <Descriptions.Item label="Ảnh minh họa">
            {news.image ? (
              <Image
                src={news.image}
                alt="news"
                width={200}
              />
            ) : (
              "Không có ảnh"
            )}
          </Descriptions.Item>

          <Descriptions.Item label="Trạng thái">
            {news.is_published ? (
              <Tag color="green">Đã xuất bản</Tag>
            ) : (
              <Tag color="red">Nháp</Tag>
            )}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
