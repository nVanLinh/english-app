import { Drawer, Descriptions, Tag } from "antd";

export default function ViewExercisePage({ open, onClose, exercise }) {
  // mapping type -> text
  const renderType = (type) => {
    switch (type) {
      case "multiple_choice":
        return "Trắc nghiệm";
      case "fill_blank":
        return "Điền vào chỗ trống";
      default:
        return type;
    }
  };

  return (
    <Drawer
      title="Chi tiết bài tập"
      width={500}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {exercise && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Tên bài tập">
            {exercise.title}
          </Descriptions.Item>
          <Descriptions.Item label="Bài học">
            {exercise.lesson_title}
          </Descriptions.Item>
          <Descriptions.Item label="Dạng bài">
            {renderType(exercise.type)}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
