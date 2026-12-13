import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Select } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { deletePlacementTest, getAllPlacementTest } from "../../../api/placementTest";
import { useNavigate } from "react-router-dom";
import ViewPlacementTestPage from "./View";
import { baseColumns } from "./constants";

export default function PlacementTestManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [title, setTitle] = useState("");
  const [isActive, setIsActive] = useState();
  const [open, setOpen] = useState(false);
  const [selectedPlacementTest, setSelectedPlacementTest] = useState(null);
  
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
              setSelectedPlacementTest(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/placement-tests-update/${record.id}`)}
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
      await deletePlacementTest(id);
      messageApi.success("Xóa bài test đầu vào thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa bài test đầu vào:", error);
      messageApi.error("Xóa bài test đầu vào thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa bài test đầu vào này?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk() {
        return handleDeleteRecord(id);
      },
    });
  };

  const fetchData = async (
    page = 1,
    limit = pageSize,
    searchTitle = title,
    searchIsActive = isActive
  ) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        title: searchTitle,
        is_active: searchIsActive,
      };
      const res = await getAllPlacementTest(query);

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
      messageApi.error("Lỗi khi tải dữ liệu bài test đầu vào!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, title, isActive);
  };

  const handleReset = () => {
    setTitle("");
    setIsActive(undefined);
    fetchData(1, pageSize, "", undefined);
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ BÀI TEST ĐẦU VÀO</span>}>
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
            onClick={() => navigate("/admin/placement-tests-create")}
          >
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          {/* Tìm kiếm theo tên */}
          <Input
            placeholder="Tìm kiếm tên bài test"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />

          {/* Lọc theo trạng thái */}
          <Select
            placeholder="Chọn trạng thái"
            value={isActive}
            onChange={(value) => setIsActive(value)}
            allowClear
            style={{ width: 150 }}
          >
            <Select.Option value={true}>Hoạt động</Select.Option>
            <Select.Option value={false}>Tạm dừng</Select.Option>
          </Select>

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
            onChange: (page, size) => fetchData(page, size, title, isActive),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewPlacementTestPage
          open={open}
          onClose={() => setOpen(false)}
          placementTest={selectedPlacementTest}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
