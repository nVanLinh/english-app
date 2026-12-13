import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Typography, Card, Input, Select } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import ViewLessonPage from "./View";
import { baseColumns } from "./constants";
import { deleteLesson, getAllLesson } from "../../../api/lesson";
import { getAllCourse } from "../../../api/course";
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";

const { Text } = Typography;
const { Option } = Select;

export default function LessonManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [courses, setCourses] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);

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
              setSelectedLesson(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/lessons-update/${record.id}`)}
          />
          <Button
            danger
            icon={<DeleteOutlined />}
            title="Xóa"
            onClick={() => showDeleteConfirm(record.id)}
          />
        </Space>
      ),
    },
  ];

  const handleDeleteRecord = async (id) => {
    try {
      await deleteLesson(id);
      messageApi.success("Xóa bài học thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa bài học:", error);
      messageApi.error("Xóa bài học thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa bài học này?`,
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
      messageApi.warning("Vui lòng chọn ít nhất một bài học để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều bài học",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} bài học đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteLesson(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} bài học!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          console.error("Lỗi khi xóa nhiều bài học:", error);
          messageApi.error("Xóa bài học thất bại!");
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

  const fetchData = async (page = 1, limit = pageSize, searchTitle = title, searchCourseId = courseId) => {
    try {
      setTableLoading(true);
      const query = { page, limit, title: searchTitle, course_id: searchCourseId };
      const res = await getAllLesson(query);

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
      messageApi.error("Lỗi khi tải dữ liệu bài học!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await getAllCourse({ page: 1, limit: 100 });
      setCourses(response.data || []);
    } catch (error) {
      messageApi.error("Lỗi khi tải danh sách khóa học!");
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, title, courseId);
  };

  const handleReset = () => {
    setTitle("");
    setCourseId("");
    fetchData(1, pageSize, "", "");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
    fetchCourses();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ BÀI HỌC</span>}>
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
            onClick={() => navigate("/admin/lessons-create")}
          >
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 16,
          }}
        >
          <Input
            placeholder="Tìm kiếm tên bài học"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />
          <Select
            placeholder="Chọn khóa học"
            value={courseId || undefined}
            onChange={setCourseId}
            allowClear
            style={{ width: 250 }}
            showSearch
            searchValue=""
            optionFilterProp="children"
            filterOption={(input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            onSearch={(value) => {
              // Tự động lọc khi nhập text
              if (value) {
                const foundCourse = courses.find(course => 
                  course.title.toLowerCase().includes(value.toLowerCase())
                );
                if (foundCourse) {
                  setCourseId(foundCourse.id);
                }
              }
            }}
            notFoundContent="Không tìm thấy khóa học"
          >
            {courses.map((course) => (
              <Option key={course.id} value={course.id}>
                {course.title}
              </Option>
            ))}
          </Select>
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
              entityName="bài học"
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
            onChange: (page, size) => fetchData(page, size, title, courseId),
            locale: { items_per_page: "/ trang" },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewLessonPage
          open={open}
          onClose={() => setOpen(false)}
          lesson={selectedLesson}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
