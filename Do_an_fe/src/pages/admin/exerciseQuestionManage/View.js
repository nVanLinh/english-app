import { Drawer, Descriptions, Tag } from "antd";

export default function ViewExerciseQuestionPage({ open, onClose, exerciseQuestion }) {
  if (!exerciseQuestion) return null;

  const renderOptions = (options) => {
    if (!options) return "Không có tùy chọn";
    
    try {
      const parsedOptions = typeof options === 'string' ? JSON.parse(options) : options;
      
      // Ưu tiên hiển thị dạng Array (format mới)
      if (Array.isArray(parsedOptions)) {
        return (
          <div>
            {parsedOptions.map((option, index) => (
              <div key={index} style={{ marginBottom: 4 }}>
                <strong>{String.fromCharCode(65 + index)}.</strong> {option}
              </div>
            ))}
          </div>
        );
      }
      
      // Backward compatibility: Nếu là object, hiển thị dạng key-value
      if (typeof parsedOptions === 'object') {
        return (
          <div>
            {Object.entries(parsedOptions).map(([key, value]) => (
              <div key={key} style={{ marginBottom: 4 }}>
                <strong>{key}:</strong> {value}
              </div>
            ))}
          </div>
        );
      }
      
      return JSON.stringify(parsedOptions);
    } catch (error) {
      return options;
    }
  };

  const getQuestionTypeText = (type) => {
    const typeMap = {
      'multiple_choice': 'Trắc nghiệm',
      'fill_blank': 'Điền vào chỗ trống',
      'reading': 'Đọc hiểu'
    };
    return typeMap[type] || type;
  };

  return (
    <Drawer
      title="Chi tiết câu hỏi"
      open={open}
      onClose={onClose}
      footer={null}
      width={600}
    >
      <Descriptions bordered column={1} size="small">
        <Descriptions.Item label="ID">
          {exerciseQuestion.id}
        </Descriptions.Item>
        <Descriptions.Item label="Câu hỏi">
          {exerciseQuestion.question_text}
        </Descriptions.Item>
        <Descriptions.Item label="Bài tập">
          {exerciseQuestion.exercise_title}
        </Descriptions.Item>
        <Descriptions.Item label="Loại câu hỏi">
          <Tag color="blue">{getQuestionTypeText(exerciseQuestion.type)}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Thứ tự">
          {exerciseQuestion.question_order}
        </Descriptions.Item>
        <Descriptions.Item label="Tùy chọn">
          {renderOptions(exerciseQuestion.options)}
        </Descriptions.Item>
        <Descriptions.Item label="Đáp án đúng">
          <strong style={{ color: '#52c41a' }}>{exerciseQuestion.correct_answer}</strong>
        </Descriptions.Item>
        <Descriptions.Item label="Audio URL">
          {exerciseQuestion.audio_url || "Không có audio"}
        </Descriptions.Item>
        <Descriptions.Item label="Giải thích đáp án">
          {exerciseQuestion.explanation || "Không có giải thích"}
        </Descriptions.Item>
        {/* <Descriptions.Item label="Ngày tạo">
          {new Date(exerciseQuestion.created_at).toLocaleString("vi-VN")}
        </Descriptions.Item>
        <Descriptions.Item label="Ngày cập nhật">
          {new Date(exerciseQuestion.updated_at).toLocaleString("vi-VN")}
        </Descriptions.Item> */}
      </Descriptions>
    </Drawer>
  );
}
