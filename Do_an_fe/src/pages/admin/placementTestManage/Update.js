import React, { useState, useEffect } from "react";
import { Form, Input, InputNumber, Switch, Button, Card, message, Row, Col } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { updatePlacementTest, getPlacementTestById } from "../../../api/placementTest";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdatePlacementTestPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  const [loadingData, setLoadingData] = useState(true);
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        id: Number(id)
      }
      const trimmedValues = trimCommonFields(payload);
      await updatePlacementTest(trimmedValues);
      messageApi.success({
        content: "Cập nhật bài test đầu vào thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/placement-tests");
    } catch (error) {
      console.error("Lỗi khi cập nhật bài test đầu vào:", error);
      messageApi.error({
        content: "Cập nhật bài test đầu vào thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchPlacementTestData = async () => {
    try {
      const res = await getPlacementTestById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu bài test đầu vào!",
        style: {
          marginTop: '8vh',
        }
      });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (id) fetchPlacementTestData()
  }, [id]);

  if (loadingData) {
    return (
      <div className="container py-8">
        <Card>
          <div style={{ textAlign: "center", padding: "50px" }}>
            Đang tải dữ liệu...
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT BÀI TEST ĐẦU VÀO</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Row gutter={24}>
            <Form.Item name="id" hidden>
              <Input type="number" />
            </Form.Item>

            <Col span={12}>
              <Form.Item
                label="Tiêu đề"
                name="title"
                rules={[
                  { required: true, message: "Vui lòng nhập tiêu đề!" },
                  { max: 255, message: "Tiêu đề không được quá 255 ký tự!" },
                ]}
              >
                <Input placeholder="Nhập tiêu đề bài test" />
              </Form.Item>
            </Col>

            {/* <Col span={12}>
              <Form.Item
                label="Số câu hỏi"
                name="total_questions"
                rules={[
                  { required: true, message: "Vui lòng nhập số câu hỏi!" },
                  { type: "number", min: 1, message: "Số câu hỏi phải lớn hơn 0!" },
                ]}
              >
                <InputNumber
                  min={0}
                  max={1000}
                  style={{ width: "100%" }}
                  placeholder="Nhập số câu hỏi"
                />
              </Form.Item>
            </Col> */}

            <Col span={12}>
              <Form.Item
                label="Trạng thái"
                name="is_active"
                valuePropName="checked"
              >
                <Switch
                  checkedChildren="Hoạt động"
                  unCheckedChildren="Tạm dừng"
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Thời gian (phút)"
                name="time_limit"
                rules={[
                  { required: true, message: "Vui lòng nhập thời gian!" },
                  { type: "number", min: 1, message: "Thời gian phải lớn hơn 0!" },
                ]}
              >
                <InputNumber
                  min={1}
                  max={300}
                  style={{ width: "100%" }}
                  placeholder="Nhập thời gian làm bài (phút)"
                />
              </Form.Item>
            </Col>
{/* 
            <Col span={12}>
              <Form.Item
                label="Điểm đạt (%)"
                name="passing_score"
                rules={[
                  { required: true, message: "Vui lòng nhập điểm đạt!" },
                  { type: "number", min: 0, max: 100, message: "Điểm đạt phải từ 0-100!" },
                ]}
              >
                <InputNumber
                  min={0}
                  max={100}
                  style={{ width: "100%" }}
                  placeholder="Nhập điểm đạt (%)"
                />
              </Form.Item>
            </Col> */}

            <Col span={24}>
              <Form.Item
                label="Video YouTube phần Nghe (URL)"
                name="video_url"
                rules={[
                  { max: 500, message: "URL video không được quá 500 ký tự!" },
                ]}
              >
                <Input placeholder="https://www.youtube.com/watch?v=... (1 video dùng chung cho phần Nghe của đề đầu vào)" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                label="Mô tả"
                name="description"
                rules={[
                  { max: 1000, message: "Mô tả không được quá 1000 ký tự!" },
                ]}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="Nhập mô tả bài test (tùy chọn)"
                />
              </Form.Item>
            </Col>


          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/placement-tests")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
