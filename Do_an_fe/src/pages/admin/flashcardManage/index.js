import React, { useEffect, useState } from "react";
import { Table, Button, Space, Modal, message, Card, Input, Upload, Select } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined, DownloadOutlined, UploadOutlined, FileTextOutlined } from "@ant-design/icons";
import { baseColumns } from "./constants";
import { useNavigate } from "react-router-dom";
import ViewFlashcardPage from "./View";
import { getAllFlashcard, deleteFlashcard, exportFlashcardsToExcel, importFlashcardsFromExcel } from "../../../api/flashcard"; // ✅ sửa lại import
import BulkDeleteButton from "../../../components/common/BulkDeleteButton";
import * as XLSX from 'xlsx';
import { getAllVocabularySet } from "../../../api/vocabularySet";

export default function FlashcardManagementPage() {
  const navigate = useNavigate();

  // State
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [messageApi, contextMessage] = message.useMessage();
  const [modal, contextModal] = Modal.useModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState("");
  const [vocabularySetId, setVocabularySetId] = useState("");
  const [vocabularySets, setVocabularySets] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState(null);

  // Bulk delete state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);

  // Import/Export state
  const [loading, setLoading] = useState(false);
  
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
            title="Xem chi tiết"
            onClick={() => {
              setSelectedFlashcard(record);
              setOpen(true);
            }}
          />
          <Button
            type="primary"
            ghost
            icon={<EditOutlined />}
            title="Sửa"
            onClick={() => navigate(`/admin/flashcards-update/${record.id}`)}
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
      await deleteFlashcard(id);
      messageApi.success("Xóa flashcard thành công!");
      await fetchData(currentPage, pageSize);
    } catch (error) {
      console.error("Lỗi khi xóa flashcard:", error);
      messageApi.error("Xóa flashcard thất bại!");
    }
  };

  const showDeleteConfirm = (id) => {
    modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa flashcard này?`,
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
      messageApi.warning("Vui lòng chọn ít nhất một flashcard để xóa!");
      return;
    }

    modal.confirm({
      title: "Xác nhận xóa nhiều flashcard",
      content: `Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} flashcard đã chọn?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkDeleteLoading(true);
          const deletePromises = selectedRowKeys.map(id => deleteFlashcard(id));
          await Promise.all(deletePromises);
          
          messageApi.success(`Xóa thành công ${selectedRowKeys.length} flashcard!`);
          setSelectedRowKeys([]);
          setSelectedRows([]);
          await fetchData(currentPage, pageSize);
        } catch (error) {
          console.error("Lỗi khi xóa nhiều flashcard:", error);
          messageApi.error("Xóa flashcard thất bại!");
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

  const fetchData = async (page = 1, limit = pageSize, searchKeyword = keyword, vocabSetId = vocabularySetId) => {
    try {
      setTableLoading(true);
      const query = {
        page,
        limit,
        word: searchKeyword || undefined,
        vocabulary_set_id: vocabSetId || undefined,
      };
      const res = await getAllFlashcard(query);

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
      messageApi.error("Lỗi khi tải dữ liệu flashcard!");
      setDataSource([]);
      setTotal(0);
    } finally {
      setTableLoading(false);
    }
  };

  const handleSearch = () => {
    fetchData(1, pageSize, keyword, vocabularySetId);
  };

  const handleReset = () => {
    setKeyword("");
    setVocabularySetId("");
    fetchData(1, pageSize, "", "");
  };

  // Fetch vocabulary sets for dropdown
  const fetchVocabularySets = async () => {
    try {
      const res = await getAllVocabularySet({ page: 1, limit: 1000 });
      setVocabularySets(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách chủ đề từ vựng:", error);
    }
  };

  // Export Excel function
  const handleExportExcel = async () => {
    try {
      setLoading(true);
      
      // Truyền các tham số lọc hiện tại
      const filterParams = {
        word: keyword,
        vocabulary_set_id: vocabularySetId,
      };
      
      console.log('Export filter params:', filterParams);
      console.log('Starting export...');
      
      const response = await exportFlashcardsToExcel(filterParams);
      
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
        const filename = response.filename || `danh_sach_flashcard_${new Date().toISOString().split('T')[0]}.xlsx`;
        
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
      const response = await importFlashcardsFromExcel(file);
      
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
        'Từ vựng': 'hello',
        'Phiên âm': '/həˈloʊ/',
        'Loại từ': 'Thán từ',
        'Định nghĩa': 'Xin chào, lời chào hỏi',
        'Ví dụ': 'Hello, how are you today?',
        'Dịch nghĩa ví dụ': 'Xin chào, hôm nay bạn thế nào?',
        'Hình ảnh': 'https://example.com/hello.jpg',
        // 'Âm thanh': 'https://example.com/hello.mp3', // Đã comment phần âm thanh
        'Bộ từ vựng': 'Từ vựng cơ bản'
      }
    ];

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    
    // Đặt độ rộng cột
    const columnWidths = [
      { wch: 20 }, // Từ vựng
      { wch: 15 }, // Phiên âm
      { wch: 15 }, // Loại từ
      { wch: 20 }, // Định nghĩa
      { wch: 50 }, // Ví dụ
      { wch: 50 }, // Dịch nghĩa ví dụ
      { wch: 30 }, // Hình ảnh
      // { wch: 30 }, // Âm thanh - Đã comment phần âm thanh
      { wch: 25 }  // Bộ từ vựng
    ];
    worksheet['!cols'] = columnWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
    
    // Tạo file và download
    XLSX.writeFile(workbook, 'template_flashcard.xlsx');
    messageApi.success("Tải template thành công!");
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
    fetchVocabularySets();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>QUẢN LÝ FLASHCARD</span>}>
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
            onClick={() => navigate("/admin/flashcards-create")}
          >
            <PlusOutlined /> Tạo mới
          </Button>
        </div>

        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
        >
          <Input
            placeholder="Tìm kiếm từ vựng"
            name="word"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={handleSearch}
            allowClear
            style={{ width: 200 }}
          />
          <Select
            placeholder="Chọn chủ đề từ vựng"
            value={vocabularySetId || undefined}
            onChange={setVocabularySetId}
            allowClear
            style={{ width: 250 }}
            options={vocabularySets.map(vocabSet => ({
              value: vocabSet.id,
              label: vocabSet.title
            }))}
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
              entityName="flashcard"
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
            onChange: (page, size) => fetchData(page, size, keyword, vocabularySetId),
            locale: {
              items_per_page: "/ trang",
            },
          }}
          scroll={{ x: "max-content" }}
        />

        <ViewFlashcardPage
          open={open}
          onClose={() => setOpen(false)}
          flashcard={selectedFlashcard}
        />
        {contextModal}
        {contextMessage}
      </Card>
    </div>
  );
}
