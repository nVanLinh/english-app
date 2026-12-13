
import React, { useEffect, useState } from "react";
import { Table, Button, Space, Tag, Modal, message, Typography, Card, Row, Col, Image, Input, Select } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, BookOutlined, EyeFilled, EyeOutlined } from "@ant-design/icons";
import { baseColumns } from "./constants";
import { deleteCourse, getAllCourse } from "../../../api/course";
import { getEnrollmentCountByCourse } from "../../../api/enrollment";
import { useNavigate } from "react-router-dom";
import ViewCoursePage from "./View";
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";

export default function CourseManagementPage() {
  const navigate = useNavigate()

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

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
              setSelectedCourse(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/courses-update/${record.id}`)}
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
  ]

  const handleDeleteRecord = async (id) => {
    try {
      await deleteCourse(id);
      messageApi.success({
        content: "Xóa khóa học thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      await fetchData(currentPage, pageSize);
    } catch (error) {
      messageApi.error({
        content: "Xóa khóa học thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa khóa học này?`,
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
      messageApi.warning("Vui lòng chọn ít nhất một khóa học để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều khóa học",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} khóa học đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteCourse(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} khóa học!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          messageApi.error("Xóa khóa học thất bại!");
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

  const fetchData = async (page = 1, limit = pageSize, searchTitle = title, searchLevel = level) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        title: searchTitle,
        ...(searchLevel && { level: searchLevel })
      }
      const res = await getAllCourse(query);
      // Promise.all được sử dụng ở đây để thực hiện song song nhiều lời gọi API lấy số lượng học viên đăng ký cho từng khóa học.
      // Cụ thể, res.data.map(...) sẽ trả về một mảng các Promise (mỗi Promise là một lần gọi getEnrollmentCountByCourse cho từng course).
      // Promise.all sẽ đợi tất cả các Promise này hoàn thành, sau đó trả về một mảng kết quả tương ứng với từng khóa học.
      // Nhờ đó, việc lấy số lượng học viên cho tất cả các khóa học diễn ra đồng thời (song song), giúp tăng hiệu suất thay vì phải chờ từng lần gọi API hoàn thành mới thực hiện lần tiếp theo (tuần tự).
      const dataWithEnrollmentCount = await Promise.all(
        res.data.map(async (course, index) => {
          let enrollmentCount = 0;
          try {
            const response = await getEnrollmentCountByCourse(course.id);
            // Nếu có dữ liệu thì lấy số lượng, không thì giữ mặc định là 0
            enrollmentCount = response.data?.count || 0;
          } catch (error) {
            console.error(`Lỗi khi lấy số lượng học viên cho khóa học ${course.id}:`, error);
          }
          return {
            ...course,
            key: index,
            enrollment_count: enrollmentCount
          };
        })
      );

      setDataSource(dataWithEnrollmentCount);
      setTotal(res.pagination.total);
      setCurrentPage(res.pagination.page);
      setPageSize(res.pagination.limit);

    } catch (error) {
      messageApi.error({
        content: "Lỗi khi tải dữ liệu khóa học!",
        style: {
          marginTop: '8vh',
        }
      });
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  }

  const handleSearch = () => {
    fetchData(1, pageSize, title, level);
  };

  const handleReset = () => {
    setTitle("");
    setLevel("");
    fetchData(1, pageSize, "", "");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize)
  }, [])

  return (
    <div className="container py-8">
      <Card
        title={<span style={{ fontSize: 20 }}>QUẢN LÝ KHÓA HỌC</span>}
      >
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button type="primary" ghost onClick={() => navigate("/admin/courses-create")}>
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          <Input
            placeholder="Tìm kiếm tên"
            name="name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />
          <Select
            placeholder="Chọn cấp độ"
            value={level || undefined}
            onChange={setLevel}
            allowClear
            style={{ width: 170 }}
          >
            <Select.Option value="a1">A1 (Sơ cấp)</Select.Option>
            <Select.Option value="a2">A2 (Sơ trung cấp)</Select.Option>
            <Select.Option value="b1">B1 (Trung cấp)</Select.Option>
            <Select.Option value="b2">B2 (Trung cao cấp)</Select.Option>
          </Select>
          <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
          <Button danger onClick={handleReset}>Hủy</Button>
        </div>

        {/* Bulk Delete Button - chỉ hiển thị khi có checkbox được chọn */}
        {selectedRowKeys.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <BulkDeleteButton
              selectedRowKeys={selectedRowKeys}
              onBulkDelete={handleBulkDelete}
              loading={bulkDeleteLoading}
              entityName="khóa học"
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
            onChange: (page, size) => fetchData(page, size, title, level),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewCoursePage
          open={open}
          onClose={() => setOpen(false)}
          course={selectedCourse}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
