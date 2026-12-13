import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Select } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { deleteExercise, getAllExercise } from "../../../api/exercise";
import { getAllLesson } from "../../../api/lesson";   // ✅ API lấy danh sách bài học
import { useNavigate } from "react-router-dom";
import ViewExercisePage from "./View";
import { baseColumns } from "./constants";
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";

export default function ExerciseManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [title, setTitle] = useState("");
  const [type, setType] = useState();
  const [lessonId, setLessonId] = useState();
  const [lessons, setLessons] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);

  // Bulk delete state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);
  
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
            title="Xem chi tiết"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedExercise(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/exercises-update/${record.id}`)}
          />
          <Button
            icon={<DeleteOutlined />}
            title="Xóa"
            danger
            onClick={() => showDeleteConfirm(record.id)}
          />
        </Space>
      ),
    },
  ];

  const handleDeleteRecord = async (id) => {
    try {
      await deleteExercise(id);
      messageApi.success("Xóa bài tập thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      messageApi.error("Xóa bài tập thất bại!");
    }
  };


  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa bài tập này?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk() {
        return handleDeleteRecord(id);
      },
    });
  };

  // Bulk delete functions
  const handleBulkDelete = () => {
    if (selectedRowKeys.length === 0) {
      messageApi.warning("Vui lòng chọn ít nhất một bài tập để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều bài tập",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} bài tập đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteExercise(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} bài tập!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          messageApi.error("Xóa bài tập thất bại!");
        } finally {
          setBulkDeleteLoading(false);
        }
      },
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedRowKeys(selectedRowKeys);
      setSelectedRows(selectedRows);
    },
    getCheckboxProps: (record) => ({
      name: record.id,
    }),
  };

  const fetchData = async (
    page = 1,
    limit = pageSize,
    searchTitle = title,
    searchType = type,
    searchLessonId = lessonId
  ) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        title: searchTitle,
        type: searchType,
        lessonId: searchLessonId,
      };
      const res = await getAllExercise(query);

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
      messageApi.error("Lỗi khi tải dữ liệu bài tập!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchLessons = async () => {
    try {
      const res = await getAllLesson({ page: 1, limit: 100 });
      setLessons(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài học:", error);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, title, type, lessonId);
  };

  const handleReset = () => {
    setTitle("");
    setType(undefined);
    setLessonId(undefined);
    fetchData(1, pageSize, "", "", undefined);
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
    fetchLessons();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ BÀI TẬP</span>}>
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            ghost
            onClick={() => navigate("/admin/exercises-create")}
          >
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          {/* Tìm kiếm theo tên */}
          <Input
            placeholder="Tìm kiếm tên bài tập"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />

          {/* Lọc theo type */}
          <Select
            placeholder="Chọn loại bài tập"
            value={type}
            onChange={(value) => setType(value)}
            allowClear
            style={{ width: 200 }}
          >
            <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
            <Select.Option value="fill_blank">Điền chỗ trống</Select.Option>
            <Select.Option value="listening">Nghe</Select.Option>
            <Select.Option value="writing">Viết</Select.Option>
          </Select>

          {/* Lọc theo bài học */}
          <Select
            placeholder="Chọn bài học"
            value={lessonId}
            onChange={(value) => setLessonId(value)}
            allowClear
            style={{ width: 200 }}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            notFoundContent="Không tìm thấy bài học"
          >
            {lessons.map((lesson) => (
              <Select.Option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </Select.Option>
            ))}
          </Select>

          {/* Nút hành động */}
          <Button type="primary" onClick={handleSearch}>
            Tìm kiếm
          </Button>
          <Button danger onClick={handleReset}>
            Hủy
          </Button>
        </div>

        {/* Bulk Delete Button - chỉ hiển thị khi có checkbox được chọn */}
        {selectedRowKeys.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <BulkDeleteButton
              selectedRowKeys={selectedRowKeys}
              onBulkDelete={handleBulkDelete}
              loading={bulkDeleteLoading}
              entityName="bài tập"
            />
          </div>
        )}

        <Table
          bordered
          rowKey="id"
          dataSource={dataSource}
          columns={columns}
          rowSelection={rowSelection}
          loading={tableLoading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            showTotal: (total) => `Tổng số ${total} bản ghi`,
            onChange: (page, size) => fetchData(page, size, title, type, lessonId),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewExercisePage
          open={open}
          onClose={() => setOpen(false)}
          exercise={selectedExercise}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
