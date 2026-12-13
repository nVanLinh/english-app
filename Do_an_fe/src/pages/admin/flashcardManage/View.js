import { Drawer, Descriptions, Tag } from "antd";
import { getWordTypeInVietnamese } from "../../../utils/wordTypeUtils";

export default function ViewFlashcardPage({ open, onClose, flashcard }) {
  return (
    <Drawer
      title="Chi tiết thẻ flashcard"
      width={600}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {flashcard && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Từ vựng">
            {flashcard.word}
          </Descriptions.Item>
          <Descriptions.Item label="Phiên âm">
            {flashcard.phonetic}
          </Descriptions.Item>
          <Descriptions.Item label="Loại từ">
            <Tag color="blue">{getWordTypeInVietnamese(flashcard.word_type)}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Định nghĩa">
            {flashcard.definition}
          </Descriptions.Item>
          <Descriptions.Item label="Câu ví dụ">
            {flashcard.example_sentence}
          </Descriptions.Item>
          <Descriptions.Item label="Dịch nghĩa ví dụ">
            {flashcard.example_translation}
          </Descriptions.Item>
          <Descriptions.Item label="Hình ảnh">
            {flashcard.image_url ? (
              <img
                src={flashcard.image_url}
                alt={flashcard.word}
                style={{ maxWidth: "100%" }}
              />
            ) : (
              "Không có"
            )}
          </Descriptions.Item>
          {/* <Descriptions.Item label="Âm thanh">
            {flashcard.audio_url ? (
              <audio controls src={flashcard.audio_url}>
                Trình duyệt không hỗ trợ audio
              </audio>
            ) : (
              "Không có"
            )}
          </Descriptions.Item> */}
          {/* <Descriptions.Item label="Ngày tạo">
            {flashcard.created_at}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày cập nhật">
            {flashcard.updated_at}
          </Descriptions.Item> */}
        </Descriptions>
      )}
    </Drawer>
  );
}
