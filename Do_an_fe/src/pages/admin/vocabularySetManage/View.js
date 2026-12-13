import { Drawer, Descriptions, Tag, Image } from "antd";

export default function ViewVocabularySetPage({ open, onClose, vocabularySet }) {
  return (
    <Drawer
      title="Chi tiết bộ từ vựng"
      width={500}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {vocabularySet && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Tên bộ từ vựng">
            {vocabularySet.title}
          </Descriptions.Item>

          <Descriptions.Item label="Tổng số từ vựng">
            {vocabularySet.total_words || 0}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
