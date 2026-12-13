import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Select, Upload } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined, DownloadOutlined, UploadOutlined, FileTextOutlined } from "@ant-design/icons";
import { deletePlacementTestQuestion, getAllPlacementTestQuestion, exportPlacementTestQuestionsToExcel, importPlacementTestQuestionsFromExcel, downloadPlacementTestTemplate } from "../../../api/placementTestQuestion";
import { getAllPlacementTest } from "../../../api/placementTest";
import { useNavigate } from "react-router-dom";
import ViewPlacementTestQuestionPage from "./View";
import { baseColumns } from "./constants";

export default function PlacementTestQuestionManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [questionText, setQuestionText] = useState("");
  const [placementTestId, setPlacementTestId] = useState();
  const [skillFilter, setSkillFilter] = useState();
  const [placementTests, setPlacementTests] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedPlacementTestQuestion, setSelectedPlacementTestQuestion] = useState(null);
  
  // Table loading state
  const [tableLoading, setTableLoading] = useState(false);
  
  // Import/Export state
  const [loading, setLoading] = useState(false);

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
              setSelectedPlacementTestQuestion(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/placement-test-questions-update/${record.id}`)}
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
      await deletePlacementTestQuestion(id);
      messageApi.success("Xóa câu hỏi test đầu vào thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa câu hỏi test đầu vào:", error);
      messageApi.error("Xóa câu hỏi test đầu vào thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa câu hỏi test đầu vào này?`,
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
    searchQuestionText = questionText,
    searchPlacementTestId = placementTestId,
    searchSkill = skillFilter
  ) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        question_text: searchQuestionText,
        placement_test_id: searchPlacementTestId,
        skill: searchSkill,
      };
      const res = await getAllPlacementTestQuestion(query);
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
      messageApi.error("Lỗi khi tải dữ liệu câu hỏi test đầu vào!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchPlacementTests = async () => {
    try {
      const res = await getAllPlacementTest({ page: 1, limit: 100 });
      setPlacementTests(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài test đầu vào:", error);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, questionText, placementTestId, skillFilter);
  };

  const handleReset = () => {
    setQuestionText("");
    setPlacementTestId(undefined);
    setSkillFilter(undefined);
    fetchData(1, pageSize, "", undefined, undefined);
  };

  // Export Excel function
  const handleExportExcel = async () => {
    try {
      setLoading(true);
      
      // Truyền các tham số lọc hiện tại
      const filterParams = {
        question_text: questionText,
        placement_test_id: placementTestId,
        skill: skillFilter,
      };
      
      console.log('Export filter params:', filterParams);
      console.log('Starting export...');
      
      const response = await exportPlacementTestQuestionsToExcel(filterParams);
      
      console.log('Export response:', response);
      
      // Kiểm tra response
      if (response && response.data) {
        // Tạo blob từ ArrayBuffer với MIME type chính xác
        const blob = new Blob([new Uint8Array(response.data)], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        
        // Tạo URL và download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Sử dụng tên file từ backend hoặc tạo tên mặc định
        const filename = response.filename || `danh_sach_cau_hoi_test_dau_vao_${new Date().toISOString().split('T')[0]}.xlsx`;
        
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        setTimeout(() => {
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }, 100);
        
        messageApi.success("Xuất file Excel thành công!");
      } else {
        throw new Error('Không có dữ liệu trả về');
      }
    } catch (error) {
      console.error("Lỗi khi xuất Excel:", error);
      messageApi.error("Xuất file Excel thất bại!");
    } finally {
      setLoading(false);
    }
  };

  // Import Excel function
  const handleImportExcel = async (file) => {
    try {
      setLoading(true);
      const response = await importPlacementTestQuestionsFromExcel(file);
      
      if (response.status === 'OK') {
        const { success, failed, errors } = response.data;
        messageApi.success(`Import hoàn thành: ${success} thành công, ${failed} thất bại`);
        
        if (errors.length > 0) {
          // Hiển thị modal với danh sách lỗi
          modal.error({
            title: 'Chi tiết lỗi import',
            content: (
              <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                {errors.map((error, index) => (
                  <div key={index} style={{ marginBottom: '8px', color: 'red' }}>
                    {error}
                  </div>
                ))}
              </div>
            ),
            width: 600
          });
        }
        
        // Refresh data
        await fetchData(currentPage, pageSize);
      }
    } catch (error) {
      console.error("Lỗi khi import Excel:", error);
      messageApi.error("Import file Excel thất bại!");
    } finally {
      setLoading(false);
    }
    return false; // Prevent default upload behavior
  };

  // Download template function (từ Backend API cho đúng format 3 kỹ năng Nghe/Đọc/Viết)
  const handleDownloadTemplate = async () => {
    try {
      setLoading(true);
      const response = await downloadPlacementTestTemplate();
      if (response && response.data) {
        const blob = new Blob([new Uint8Array(response.data)], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = response.filename || 'template_import_export_test_dau_vao.xlsx';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }, 100);
        messageApi.success("Tải template test đầu vào 3 kỹ năng thành công!");
      }
    } catch (error) {
      console.error("Lỗi khi tải template:", error);
      messageApi.error("Tải template thất bại!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
    fetchPlacementTests();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ CÂU HỎI TEST ĐẦU VÀO</span>}>
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end", // dồn hết sang phải
            alignItems: "center",
            gap: 8, // thêm khoảng cách giữa các nút
          }}
        >
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExportExcel}
            loading={loading}
          >
            Export
          </Button>

          <Button
            icon={<FileTextOutlined />}
            onClick={handleDownloadTemplate}
          >
            Tải template
          </Button>

          <Upload
            accept=".xlsx,.xls"
            beforeUpload={handleImportExcel}
            showUploadList={false}
          >
            <Button
              icon={<UploadOutlined />}
              loading={loading}
            >
              Import
            </Button>
          </Upload>

          <Button
            type="primary"
            ghost
            onClick={() => navigate("/admin/placement-test-questions-create")}
          >
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          {/* Tìm kiếm theo câu hỏi */}
          <Input
            placeholder="Tìm kiếm câu hỏi"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />



          {/* Lọc theo kỹ năng */}
          <Select
            placeholder="Chọn kỹ năng"
            value={skillFilter}
            onChange={(value) => setSkillFilter(value)}
            allowClear
            style={{ width: 150 }}
          >
            <Select.Option value="listening">Nghe</Select.Option>
            <Select.Option value="reading">Đọc</Select.Option>
            <Select.Option value="writing">Viết</Select.Option>
          </Select>

          {/* Lọc theo bài test */}
          <Select
            placeholder="Chọn bài test"
            value={placementTestId}
            onChange={(value) => setPlacementTestId(value)}
            allowClear
            style={{ width: 200 }}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            notFoundContent="Không tìm thấy bài test"
          >
            {placementTests.map((placementTest) => (
              <Select.Option key={placementTest.id} value={placementTest.id}>
                {placementTest.title}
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
            onChange: (page, size) => fetchData(page, size, questionText, placementTestId, skillFilter),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewPlacementTestQuestionPage
          open={open}
          onClose={() => setOpen(false)}
          placementTestQuestion={selectedPlacementTestQuestion}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
