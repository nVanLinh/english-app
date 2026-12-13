import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Select } from "antd";
import { EyeOutlined, DownloadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getAllPlacementTestResults } from "../../../api/placementTestResult";
import { baseColumns } from "./constants";
import ViewPlacementTestResultPage from "./View";

const { Option } = Select;

export default function PlacementTestResultManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async (page = 1, limit = pageSize, searchKeyword = keyword) => {
    setLoading(true);
    try {
      const query = {
        page,
        limit,
        keyword: searchKeyword
      }
      const res = await getAllPlacementTestResults(query);
      if (res.status === "OK") {
        const data = res.data.data.map((item, index) => ({
          ...item,
          key: index
        })) || [];
        setDataSource(data);
        setTotal(res.data.pagination.total);
        setCurrentPage(res.data.pagination.page);
        setPageSize(res.data.pagination.limit);
      } else {
        messageApi.error(res.message || "Lỗi khi tải dữ liệu!");
        setDataSource([]);
        setTotal(0);
      }

    } catch (error) {
      messageApi.error("Lỗi khi tải dữ liệu kết quả test đầu vào!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setLoading(false);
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
              setSelectedResult(record);
              setOpen(true);
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="container py-8">
      <Card
        title={<span style={{ fontSize: 20 }}>QUẢN LÝ KẾT QUẢ TEST ĐẦU VÀO</span>}
      >
        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          <Input
            placeholder="Tìm kiếm tên học viên/email/bài test"
            name="keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 300 }}
          />
          <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
          <Button danger onClick={handleReset}>Hủy</Button>
        </div>
        <Table
          bordered
          rowKey="id"
          dataSource={dataSource}
          columns={columns}
          loading={loading}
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

        <ViewPlacementTestResultPage
          open={open}
          onClose={() => setOpen(false)}
          result={selectedResult}
          onUpdated={() => fetchData(currentPage, pageSize, keyword)}
        />
      </Card>
      {contextModal}
      {contextMessage}
    </div>
  );
}
