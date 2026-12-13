import React from "react";
import { Card, Form, Input, InputNumber, Button, Select, Row, Col, message } from "antd";
import { createCourse } from "../../../api/course";
import { useNavigate } from "react-router-dom";
import { trimCommonFields } from "../../../utils/formUtils";

export default function CreateCoursePage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before processing
      const trimmedValues = trimCommonFields(values);
      const response = await createCourse(trimmedValues);
      
      // Kiểm tra response có thành công không
      if (response?.data?.status === "OK" || response?.status === "OK") {
        messageApi.success({
          content: "Tạo khóa học thành công!",
          style: {
            marginTop: '8vh',
          }
        });
        navigate("/admin/courses");
      } else {
        // Nếu response có status 'err', hiển thị message từ server
        const errorMessage = response?.data?.message || response?.message || "Tạo khóa học thất bại!";
        messageApi.error({
          content: errorMessage,
          style: {
            marginTop: '8vh',
          }
        });
      }
    } catch (error) {
      console.error("Error creating course:", error);
      // Kiểm tra nếu error có response data
      const errorMessage = error?.response?.data?.message || error?.message || "Tạo khóa học thất bại!";
      messageApi.error({
        content: errorMessage,
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI KHÓA HỌC</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            level: "a1",
            price: 0,
            total_lessons: 0,
          }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="title"
                label="Tên khóa học"
                rules={[{ required: true, message: "Vui lòng nhập tên khóa học" }]}
              >
                <Input placeholder="Nhập tên khóa học" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="thumbnail_url" label="Ảnh khóa học (URL)">
                <Input placeholder="Nhập đường dẫn ảnh" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="price"
                label="Giá"
                rules={[{ required: true, message: "Vui lòng nhập giá" }]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  step={1000}
                  placeholder="Nhập giá (VND)"
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="tag" label="Tag">
                <Input placeholder="Ví dụ: Nâng cao, trung cấp" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="level" label="Trình độ">
                <Select>
                  <Select.Option value="a1">A1 (Sơ cấp)</Select.Option>
                  <Select.Option value="a2">A2 (Sơ trung cấp)</Select.Option>
                  <Select.Option value="b1">B1 (Trung cấp)</Select.Option>
                  <Select.Option value="b2">B2 (Trung cao cấp)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="total_lessons" label="Tổng số bài học">
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item 
                name="order_number" 
                label="Số thứ tự"
                rules={[{ required: true, message: "Vui lòng nhập số thứ tự" }]}
              >
                <InputNumber 
                  min={1} 
                  style={{ width: "100%" }} 
                  placeholder="Nhập số thứ tự trong level"
                />
              </Form.Item>
            </Col>


            <Col span={12}>
              <Form.Item name="description" label="Mô tả">
                <Input.TextArea rows={1} placeholder="Nhập mô tả khóa học" />
              </Form.Item>
            </Col>
          </Row>

          {/* Nút tạo mới căn sang phải */}
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              Tạo mới
            </Button>
            <Button style={{ marginLeft: 8 }} onClick={() => { navigate(-1) }} >
              Hủy
            </Button>
          </Form.Item>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
