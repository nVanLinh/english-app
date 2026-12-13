import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Select, Upload } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined, DownloadOutlined, UploadOutlined, FileTextOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { baseColumns } from "./constants";
import { deleteExerciseQuestion, getAllExerciseQuestion, exportExerciseQuestionsToExcel, importExerciseQuestionsFromExcel } from "../../../api/exerciseQuestion";
import { getAllExercise } from "../../../api/exercise";
import ViewExerciseQuestionPage from "./View";
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";
import * as XLSX from 'xlsx';

export default function ExerciseQuestionManagementPage() {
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
  const [exerciseId, setExerciseId] = useState();
  const [exercises, setExercises] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedExerciseQuestion, setSelectedExerciseQuestion] = useState(null);
  const [loading, setLoading] = useState(false); // For import/export
  
  // Table loading state
  const [tableLoading, setTableLoading] = useState(false);

  // Bulk delete state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);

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
              setSelectedExerciseQuestion(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/exercises/questions-update/${record.id}`)}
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
      await deleteExerciseQuestion(id);
      messageApi.success("Xóa câu hỏi thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa câu hỏi:", error);
      messageApi.error("Xóa câu hỏi thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa câu hỏi này?`,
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
      messageApi.warning("Vui lòng chọn ít nhất một câu hỏi để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều câu hỏi",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} câu hỏi đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteExerciseQuestion(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} câu hỏi!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          console.error("Lỗi khi xóa nhiều câu hỏi:", error);
          messageApi.error("Xóa câu hỏi thất bại!");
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
    // searchType = type,
    searchExerciseId = exerciseId
  ) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        title: searchTitle,
        // type: searchType,
        exerciseId: searchExerciseId,
      };
      const res = await getAllExerciseQuestion(query);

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
      messageApi.error("Lỗi khi tải dữ liệu câu hỏi!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchExercise = async () => {
    try {
      const res = await getAllExercise({ page: 1, limit: 100 });
      setExercises(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài học:", error);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, title, type, exerciseId);
  };

  const handleReset = () => {
    setTitle("");
    setType(undefined);
    setExerciseId(undefined);
    fetchData(1, pageSize, "", "", undefined);
  };

  // Export Excel function
  const handleExportExcel = async () => {
    try {
      setLoading(true);
      
      // Truyền các tham số lọc hiện tại
      const filterParams = {
        title: title,
        exerciseId: exerciseId,
        type: type
      };
      
      console.log('Export filter params:', filterParams);
      console.log('Starting export...');
      
      const response = await exportExerciseQuestionsToExcel(filterParams);
      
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
        const filename = response.filename || `danh_sach_cau_hoi_${new Date().toISOString().split('T')[0]}.xlsx`;
        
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
      const response = await importExerciseQuestionsFromExcel(file);
      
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

  // Download template function
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'STT': 1,
        'Câu hỏi': 'What is the capital of Vietnam?',
        'Thứ tự': 1,
        'Bài tập': 'Basic English Quiz',
        'Tùy chọn': 'Hanoi | Ho Chi Minh City | Da Nang | Hue',
        'Đáp án': 'A',
        'Giải thích đáp án': 'Hanoi is the capital city of Vietnam',
        'Dạng bài': 'Trắc nghiệm'
      }
    ];

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    
    // Đặt độ rộng cột - giống y hệt export
    const columnWidths = [
      { wch: 5 },   // STT
      { wch: 40 },  // Câu hỏi
      { wch: 8 },   // Thứ tự
      { wch: 30 },  // Bài tập
      { wch: 40 },  // Tùy chọn
      { wch: 8 },   // Đáp án
      { wch: 40 },  // Giải thích đáp án
      { wch: 15 }   // Dạng bài
    ];
    worksheet['!cols'] = columnWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
    
    // Tạo file và download
    XLSX.writeFile(workbook, 'template_cau_hoi.xlsx');
    messageApi.success("Tải template thành công!");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
    fetchExercise();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ CÂU HỎI</span>}>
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
          onClick={() => navigate("/admin/exercises/questions-create")}
        >
          <PlusOutlined /> Tạo mới
        </Button>
      </div>
        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          {/* Tìm kiếm theo tên */}
          <Input
            placeholder="Tìm kiếm tên câu hỏi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />

          {/* Lọc theo type */}
          {/* <Select
            placeholder="Chọn loại câu hỏi"
            value={type}
            onChange={(value) => setType(value)}
            allowClear
            style={{ width: 200 }}
          >
            <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
            <Select.Option value="fill_blank">Điền chỗ trống</Select.Option>
            <Select.Option value="listening">Nghe</Select.Option>
            <Select.Option value="writing">Viết</Select.Option>
          </Select> */}

          {/* Lọc theo bài học */}
          <Select
            placeholder="Chọn bài tập"
            value={exerciseId}
            onChange={(value) => setExerciseId(value)}
            allowClear
            style={{ width: 300 }}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            notFoundContent="Không tìm thấy bài tập"
          >
            {exercises.map((exercise) => (
              <Select.Option key={exercise.id} value={exercise.id}>
                {exercise.title}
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
              entityName="câu hỏi"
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
            onChange: (page, size) => fetchData(page, size, title, type, exerciseId),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewExerciseQuestionPage
          open={open}
          onClose={() => setOpen(false)}
          exerciseQuestion={selectedExerciseQuestion}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
