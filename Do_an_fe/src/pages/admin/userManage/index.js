
import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { baseColumns } from "./constants";
import { useNavigate } from "react-router-dom";
import ViewCoursePage from "./View";
import { deleteUser, getAllUser } from "../../../api/user";
import ViewUserPage from "./View";
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";

export default function UserManagementPage() {
  const navigate = useNavigate()

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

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
              setSelectedUser(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/users-update/${record.id}`)}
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
      await deleteUser(id);
      messageApi.success("Xóa người dùng thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa người dùng:", error);
      messageApi.error("Xóa người dùng thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa người dùng này?`,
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
      messageApi.warning("Vui lòng chọn ít nhất một người dùng để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều người dùng",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} người dùng đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteUser(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} người dùng!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          console.error("Lỗi khi xóa nhiều người dùng:", error);
          messageApi.error("Xóa người dùng thất bại!");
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

  const fetchData = async (page = 1, limit = pageSize, searchKeyword = keyword) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        keyword: searchKeyword
      }
      const res = await getAllUser(query);

      const data = res.data.data.map((item, index) => ({
        ...item,
        key: index
      })) || [];
      setDataSource(data);
      setTotal(res.data.pagination.total);
      setCurrentPage(res.data.pagination.page);
      setPageSize(res.data.pagination.limit);

    } catch (error) {
      messageApi.error("Lỗi khi tải dữ liệu người dùng!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  }

  const handleSearch = () => {
    fetchData(1, pageSize, keyword);
  };

  const handleReset = () => {
    setKeyword("");
    fetchData(1, pageSize, "");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize)
  }, [])

  return (
    <div className="container py-8">
      <Card
        title={<span style={{ fontSize: 20 }}>QUẢN LÝ NGƯỜI DÙNG</span>}
      >
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button type="primary" ghost onClick={() => navigate("/admin/users-create")}>
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          <Input
            placeholder="Tìm kiếm họ tên/tài khoản"
            name="name"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />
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
              entityName="người dùng"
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
            onChange: (page, size) => fetchData(page, size, keyword),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewUserPage
          open={open}
          onClose={() => setOpen(false)}
          user={selectedUser}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
