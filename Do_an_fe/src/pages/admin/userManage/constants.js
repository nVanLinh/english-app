import { Tag, Typography } from "antd";
import { getLevelDisplayName, getLevelTagColor } from "../../../utils/levelUtils";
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
    title: "Họ tên",
    dataIndex: "fullname",
    key: "fullname",
  },
  {
    title: "Tài khoản",
    dataIndex: "username",
    key: "username",
  },
  {
    title: "Vai trò",
    dataIndex: "role",
    key: "role",
    render: (role) => (
      <Tag color={role === "admin" ? "purple" : "blue"}>
        {role === "admin" ? "Quản trị viên" : "Học viên"}
      </Tag>
    ),
  },
  {
    title: "Level",
    dataIndex: "level",
    key: "level",
    render: (level) => (
      <Tag color={getLevelTagColor(level)}>{getLevelDisplayName(level)}</Tag>
    )
  },
  {
    title: "Trạng thái",
    dataIndex: "is_active",
    key: "is_active",
    render: (active) =>
      active ? (
        <Tag color="green">Hoạt động</Tag>
      ) : (
        <Tag color="gray">Không hoạt động</Tag>
      ),
  },
];
