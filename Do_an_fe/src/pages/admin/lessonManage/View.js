import { Drawer, Descriptions, Tag } from "antd";

export default function ViewLessonPage({ open, onClose, lesson }) {
  return (
    <Drawer
      title="Chi tiết bài học"
      width={500}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {lesson && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Tiêu đề">
            {lesson.title}
          </Descriptions.Item>
          <Descriptions.Item label="Khóa học">
          <Tag color="green">{lesson.course_title}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Video URL">
            {lesson.video_url}
          </Descriptions.Item>
          <Descriptions.Item label="Nội dung">
            {lesson.content}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
