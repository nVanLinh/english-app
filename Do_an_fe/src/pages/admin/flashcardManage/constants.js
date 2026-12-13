import { Tag, Typography } from "antd";
import { truncateText } from "../../../utils/textUtils";
import { getWordTypeInVietnamese } from "../../../utils/wordTypeUtils";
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
    title: "Từ vựng",
    dataIndex: "word",
    key: "word",
  },
  {
    title: "Phiên âm",
    dataIndex: "phonetic",
    key: "phonetic",
  },
  {
    title: "Loại từ",
    dataIndex: "word_type",
    key: "word_type",
    render: (wordType) => {
      const wordTypeText = getWordTypeInVietnamese(wordType);
      return wordTypeText ? (
        <Tag color="purple">{wordTypeText}</Tag>
      ) : (
        <Text type="secondary">-</Text>
      );
    },
  },
  {
    title: "Định nghĩa",
    dataIndex: "definition",
    key: "definition",
    render: (definition) => truncateText(definition, 80),
    ellipsis: true,
  },
  {
    title: "Bộ từ vựng",
    dataIndex: "vocabulary_set_title",
    key: "vocabulary_set_title",
    render: (text) => <Tag color="blue">{text}</Tag>,
  },
  {
    title: "Ví dụ",
    dataIndex: "example_sentence",
    key: "example_sentence",
    render: (example) => truncateText(example, 80),
    ellipsis: true,
  },
  {
    title: "Dịch nghĩa ví dụ",
    dataIndex: "example_translation",
    key: "example_translation",
    render: (translation) => truncateText(translation, 80),
    ellipsis: true,
  },
  {
    title: "Hình ảnh",
    dataIndex: "image_url",
    key: "image_url",
    render: (url) =>
      url ? (
        <img src={url} alt="flashcard" style={{ width: 60, height: 60, objectFit: "cover" }} />
      ) : (
        <Text type="secondary">Không có</Text>
      ),
  },
  {
    title: "Âm thanh",
    dataIndex: "audio_url",
    key: "audio_url",
    render: (url) =>
      url ? (
        <audio controls style={{ width: 120 }}>
          <source src={url} type="audio/mpeg" />
          Trình duyệt không hỗ trợ
        </audio>
      ) : (
        <Text type="secondary">Không có</Text>
      ),
  },
];
