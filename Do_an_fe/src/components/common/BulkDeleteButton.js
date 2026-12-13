import React from 'react';
import { Button } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

/**
 * BulkDeleteButton - Component chung cho nút xóa nhiều bản ghi
 * @param {Object} props
 * @param {Array} props.selectedRowKeys - Mảng ID các bản ghi đã chọn
 * @param {Function} props.onBulkDelete - Function xử lý xóa nhiều bản ghi
 * @param {boolean} props.loading - Trạng thái loading
 * @param {string} props.entityName - Tên entity (ví dụ: "câu hỏi", "bài tập")
 * @param {Object} props.buttonProps - Props bổ sung cho Button
 */
const BulkDeleteButton = ({
  selectedRowKeys = [],
  onBulkDelete,
  loading = false,
  entityName = "bản ghi",
  buttonProps = {}
}) => {
  const count = selectedRowKeys.length;
  
  return (
    <Button
      danger
      icon={<DeleteOutlined />}
      onClick={onBulkDelete}
      disabled={count === 0}
      loading={loading}
      {...buttonProps}
    >
      Xóa đã chọn ({count})
    </Button>
  );
};

export default BulkDeleteButton;
