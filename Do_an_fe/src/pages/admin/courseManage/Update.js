import React, { useEffect } from "react";
import { Card, Form, Input, InputNumber, Button, Select, Row, Col, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getCourseById, updateCourse } from "../../../api/course";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateCoursePage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before processing
      const trimmedValues = trimCommonFields(values);
      await updateCourse(trimmedValues)
      navigate("/admin/courses")
    } catch (error) {
      messageApi.error({
        content: "Cập nhật khóa học thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getCourseById(id)
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu khóa học!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  }

  // Effect
  useEffect(() => {
    if (id) fetchDataById(id);
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT KHÓA HỌC</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            level: "a1",
            total_lessons: 0,
          }}
        >
          <Row gutter={24}>
            <Form.Item name="id" hidden>
              <Input type="number" />
            </Form.Item>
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


          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/courses")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
