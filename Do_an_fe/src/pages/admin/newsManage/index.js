import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import ViewNewsPage from "./View";
import { deleteNews, getAllNews } from "../../../api/news";
import { newsColumns } from "./constants";
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";

export default function NewsManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState(null);

  // Bulk delete state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);
  
  // Table loading state
  const [tableLoading, setTableLoading] = useState(false);

  const columns = [
    ...newsColumns,
    {
      title: "Thao tác",
      key: "actions",
      fixed: "right",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            title="Xem chi tiết"
            onClick={() => {
              setSelectedNews(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/news-update/${record.id}`)}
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
      await deleteNews(id);
      messageApi.success("Xóa tin tức thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa tin tức:", error);
      messageApi.error("Xóa tin tức thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa tin tức này?`,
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
      messageApi.warning("Vui lòng chọn ít nhất một tin tức để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều tin tức",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} tin tức đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteNews(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} tin tức!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          console.error("Lỗi khi xóa nhiều tin tức:", error);
          messageApi.error("Xóa tin tức thất bại!");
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

  const fetchData = async (page = 1, limit = pageSize, searchKeyword = title) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        title: searchKeyword,
      };
      const res = await getAllNews(query);

      const data =
        res.data.data.map((item, index) => ({
          ...item,
          key: item.id || index,
        })) || [];
      setDataSource(data);
      setTotal(res.data.pagination.total);
      setCurrentPage(res.data.pagination.page);
      setPageSize(res.data.pagination.limit);
    } catch (error) {
      messageApi.error("Lỗi khi tải dữ liệu tin tức!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, title);
  };

  const handleReset = () => {
    setTitle("");
    setCurrentPage(1);
    fetchData(1, pageSize, "");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ TIN TỨC</span>}>
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button type="primary" ghost onClick={() => navigate("/admin/news-create")}>
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          <Input
            placeholder="Tìm kiếm tin tức"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />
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
              entityName="tin tức"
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
            onChange: (page, size) => fetchData(page, size, title),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewNewsPage
          open={open}
          onClose={() => setOpen(false)}
          news={selectedNews}
        />
      </Card>
      {contextModal}
      {contextMessage}
    </div>
  );
}
