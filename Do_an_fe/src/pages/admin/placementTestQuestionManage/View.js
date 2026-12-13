import React from "react";
import { Modal, Descriptions, Tag, Divider, Drawer } from "antd";

export default function ViewPlacementTestQuestionPage({ open, onClose, placementTestQuestion }) {
  if (!placementTestQuestion) return null;

  const renderOptions = (options) => {
    if (!options) return "Không có tùy chọn";
    
    try {
      const parsedOptions = typeof options === 'string' ? JSON.parse(options) : options;
      
      // Ưu tiên hiển thị dạng Array (format chuẩn)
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
      'fill_blank': 'Điền chỗ trống',
      'listening': 'Nghe',
      'writing': 'Viết',
      'reading': 'Đọc hiểu'
    };
    return typeMap[type] || type;
  };


  return (
    <Drawer
      title="Chi tiết câu hỏi test đầu vào"
      open={open}
      onClose={onClose}
      footer={null}
      width={600}
    >
      <Descriptions bordered column={1} size="small">
        <Descriptions.Item label="ID">
          {placementTestQuestion.id}
        </Descriptions.Item>
        <Descriptions.Item label="Câu hỏi">
          {placementTestQuestion.question_text}
        </Descriptions.Item>
        <Descriptions.Item label="Bài test">
          {placementTestQuestion.placement_test_title}
        </Descriptions.Item>
        <Descriptions.Item label="Kỹ năng">
          <Tag color="blue">
            {placementTestQuestion.skill === "listening"
              ? "Nghe"
              : placementTestQuestion.skill === "writing"
              ? "Viết"
              : "Đọc"}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Loại câu hỏi">
          <Tag color="purple">
            {getQuestionTypeText(placementTestQuestion.question_type || "multiple_choice")}
          </Tag>
        </Descriptions.Item>
        {placementTestQuestion.reading_passage && (
          <Descriptions.Item label="Đoạn văn đọc hiểu">
            <div style={{ whiteSpace: "pre-line", maxHeight: 160, overflowY: "auto" }}>
              {placementTestQuestion.reading_passage}
            </div>
          </Descriptions.Item>
        )}
        <Descriptions.Item label="Tùy chọn">
          {renderOptions(placementTestQuestion.options)}
        </Descriptions.Item>
        <Descriptions.Item label="Đáp án đúng">
          <strong style={{ color: '#52c41a' }}>{placementTestQuestion.correct_answer || "(Chấm thủ công)"}</strong>
        </Descriptions.Item>
        {placementTestQuestion.question_type === "writing" && (
          <Descriptions.Item label="Giới hạn số chữ">
            Tối đa {placementTestQuestion.max_words || 200} từ
          </Descriptions.Item>
        )}
        <Descriptions.Item label="Giải thích">
          {placementTestQuestion.explanation || "Không có giải thích"}
        </Descriptions.Item>
        <Descriptions.Item label="Thứ tự">
          {placementTestQuestion.order_index}
        </Descriptions.Item>
        {/* <Descriptions.Item label="Ngày tạo">
          {new Date(placementTestQuestion.created_at).toLocaleString("vi-VN")}
        </Descriptions.Item>
        <Descriptions.Item label="Ngày cập nhật">
          {new Date(placementTestQuestion.updated_at).toLocaleString("vi-VN")}
        </Descriptions.Item> */}
      </Descriptions>
    </Drawer>
  );
}
