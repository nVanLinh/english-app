import { Drawer, Descriptions, Tag } from "antd";
import { formatTextWithLineBreaks } from "../../../utils/textUtils";
import { getLevelDisplayName, getLevelTagColor } from "../../../utils/levelUtils";

export default function ViewCoursePage({ open, onClose, course }) {
  return (
    <Drawer
      title="Chi tiết khóa học"
      width={500}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {course && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Tên khóa học">
            {course.title}
          </Descriptions.Item>
          <Descriptions.Item label="Mô tả">
            <div className="whitespace-pre-line">
              {formatTextWithLineBreaks(course.description)}
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="Trình độ">
            <Tag color={getLevelTagColor(course.level)}>
              {getLevelDisplayName(course.level)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Số thứ tự">
            <Tag color="orange" style={{ padding: "2px 12px" }}>
              {course.order_number || 1}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Tổng số bài học">
            <Tag color="purple" style={{ padding: "2px 12px" }}>
              {course.total_lessons} bài học
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Giá">
            <Tag color="green" style={{ padding: "2px 12px" }}>
              {course.price?.toLocaleString()} VNĐ
            </Tag>
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
