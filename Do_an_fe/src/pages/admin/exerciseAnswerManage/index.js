import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Select } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { baseColumns } from "./constants";
import { getAllExercise } from "../../../api/exercise";
import ViewExerciseQuestionPage from "./View";
import { deleteExerciseAnswer, getAllExerciseAnswer } from "../../../api/exerciseAnswer";
import { getAllUser } from "../../../api/user";

export default function ExerciseAnswerManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [userId, setUserId] = useState();
  const [questionText, setQuestionText] = useState("");
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedExerciseAnswer, setSelectedExerciseAnswer] = useState(null);
  
  // Table loading state
  const [tableLoading, setTableLoading] = useState(false);

  const columns = [
    ...baseColumns,
    {
      title: "Thao tác",
      key: "actions",
      fixed: "right",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedExerciseAnswer(record);
              setOpen(true);
            }}
          />
          {/* <Button
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/exercises/answers-update/${record.id}`)}
          />
          <Button
            icon={<DeleteOutlined />}
            title="Xóa"
            danger
            onClick={() => showDeleteConfirm(record.id)}
          /> */}
        </Space>
      ),
    },
  ];

  // const handleDeleteRecord = async (id) => {
  //   try {
  //     await deleteExerciseAnswer(id);
  //     messageApi.success("Xóa trả lời thành công!");
  //     await fetchData(currentPage, pageSize);
  //   } catch (error) {
  //     console.error("Lỗi khi xóa trả lời:", error);
  //     messageApi.error("Xóa câu trả lời thất bại!");
  //   }
  // };

  // const showDeleteConfirm = (id) => {
  //   modal.confirm({
  //     title: "Xác nhận xóa",
  //     content: `Bạn có chắc chắn muốn xóa trả lời này?`,
  //     okText: "Xóa",
  //     okType: "danger",
  //     cancelText: "Hủy",
  //     onOk() {
  //       return handleDeleteRecord(id);
  //     },
  //   });
  // };

  const fetchData = async (
    page = 1,
    limit = pageSize,
    searchUser = userId,
    searchQuestionText = questionText,
  ) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        userId: searchUser,
        questionText: searchQuestionText || undefined,
      };
      const res = await getAllExerciseAnswer(query);

      const data =
        res.data.data.map((item, index) => ({
          ...item,
          key: index,
        })) || [];
      setDataSource(data);
      setTotal(res.data.pagination.total);
      setCurrentPage(res.data.pagination.page);
      setPageSize(res.data.pagination.limit);
    } catch (error) {
      messageApi.error("Lỗi khi tải dữ liệu câu trả lời!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await getAllUser({ page: 1, limit: 100 });
      setUsers(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài học:", error);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, userId, questionText);
  };

  const handleReset = () => {
    setUserId(undefined);
    setQuestionText("");
    fetchData(1, pageSize, undefined, "");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
    fetchUser();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ CÂU TRẢ LỜI</span>}>
        {/* <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            ghost
            onClick={() => navigate("/admin/exercises/answers-create")}
          >
            <PlusOutlined /> Tạo mới
          </Button>
        </div> */}

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          <Select
            placeholder="Chọn học viên"
            value={userId}
            onChange={(value) => setUserId(value)}
            allowClear
            style={{ width: 200 }}
          >
            {users.map((user) => (
              <Select.Option key={user.id} value={user.id}>
                {user.fullname || user.username}
              </Select.Option>
            ))}
          </Select>

          <Input
            placeholder="Tìm kiếm theo câu hỏi"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            allowClear
            style={{ width: 250 }}
            onPressEnter={handleSearch}
          />

          {/* Nút hành động */}
          <Button type="primary" onClick={handleSearch}>
            Tìm kiếm
          </Button>
          <Button danger onClick={handleReset}>
            Hủy
          </Button>
        </div>

        <Table
          bordered
          rowKey="id"
          dataSource={dataSource}
          columns={columns}
          loading={tableLoading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            showTotal: (total) => `Tổng số ${total} bản ghi`,
            onChange: (page, size) => fetchData(page, size, userId, questionText),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewExerciseQuestionPage
          open={open}
          onClose={() => setOpen(false)}
          exerciseAnswer={selectedExerciseAnswer}
          onUpdated={() => fetchData(currentPage, pageSize, userId, questionText)}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
