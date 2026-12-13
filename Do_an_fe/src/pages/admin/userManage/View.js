import { Drawer, Descriptions, Tag } from "antd";
import { getLevelDisplayName, getLevelTagColor } from "../../../utils/levelUtils";

export default function ViewUserPage({ open, onClose, user }) {
  return (
    <Drawer
      title="Chi tiết người dùng"
      width={500}
      placement="right"
      onClose={onClose}
      open={open}
    >
      {user && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="Tên đăng nhập">
            {user.username}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {user.email}
          </Descriptions.Item>
          <Descriptions.Item label="Vai trò">
            <Tag color={user.role === "admin" ? "red" : "blue"}>
              {user.role}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Trình độ">
            <Tag color={getLevelTagColor(user.level)}>
              {getLevelDisplayName(user.level)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <Tag color={user.is_active ? "green" : "volcano"}>
              {user.is_active ? "Hoạt động" : "Ngừng hoạt động"}
            </Tag>
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
