import React from "react";
import { Modal, Descriptions, Tag, Drawer } from "antd";

export default function ViewPlacementTestPage({ open, onClose, placementTest }) {
  if (!placementTest) return null;

  return (
    <Drawer
      title="Chi tiết bài test đầu vào"
      open={open}
      onClose={onClose}
      footer={null}
      width={600}
    >
      <Descriptions bordered column={1} size="small">
        <Descriptions.Item label="ID">
          {placementTest.id}
        </Descriptions.Item>
        <Descriptions.Item label="Tiêu đề">
          {placementTest.title}
        </Descriptions.Item>
        <Descriptions.Item label="Mô tả">
          {placementTest.description || "Không có mô tả"}
        </Descriptions.Item>
        <Descriptions.Item label="Số câu hỏi">
          {placementTest.total_questions}
        </Descriptions.Item>
        <Descriptions.Item label="Thời gian (phút)">
          {placementTest.time_limit}
        </Descriptions.Item>
        {/* <Descriptions.Item label="Điểm đạt">
          {placementTest.passing_score}%
        </Descriptions.Item> */}
        <Descriptions.Item label="Trạng thái">
          <Tag color={placementTest.is_active ? "green" : "red"}>
            {placementTest.is_active ? "Hoạt động" : "Tạm dừng"}
          </Tag>
        </Descriptions.Item>
        {/* <Descriptions.Item label="Ngày tạo">
          {new Date(placementTest.created_at).toLocaleString("vi-VN")}
        </Descriptions.Item>
        <Descriptions.Item label="Ngày cập nhật">
          {new Date(placementTest.updated_at).toLocaleString("vi-VN")}
        </Descriptions.Item> */}
      </Descriptions>
    </Drawer>
  );
}
