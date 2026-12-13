import React, { useState, useEffect } from "react";
import { Form, Input, InputNumber, Select, Button, Card, message, Row, Col, Radio } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { updatePlacementTestQuestion, getPlacementTestQuestionById, getAllPlacementTestQuestion } from "../../../api/placementTestQuestion";
import { getAllPlacementTest } from "../../../api/placementTest";
import { trimCommonFields } from "../../../utils/formUtils";
// import { getSectionOptions } from "../../../utils/placementTestUtils"; // Đã loại bỏ section

export default function UpdatePlacementTestQuestionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  const [loadingData, setLoadingData] = useState(true);
  const [messageApi, contextMessage] = message.useMessage();
  const [placementTests, setPlacementTests] = useState([]);
  const selectedSkill = Form.useWatch("skill", form) || "reading";
  const selectedQuestionType = Form.useWatch("question_type", form) || "multiple_choice";

  const fetchPlacementTests = async () => {
    try {
      const res = await getAllPlacementTest({ page: 1, limit: 100 });
      setPlacementTests(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài test đầu vào:", error);
    }
  };

  const handleSubmit = async (values) => {
    try {
      const trimmedValues = trimCommonFields(values);
      trimmedValues.reading_passage_id = null;

      if (trimmedValues.question_type !== "multiple_choice") {
        trimmedValues.options = null;
      } else if (values.options && typeof values.options === 'string') {
        trimmedValues.options = values.options
          .split('\n')
          .map(option => option.trim())
          .filter(option => option.length > 0);
      }

      if (trimmedValues.question_type === "writing" && !trimmedValues.correct_answer) {
        trimmedValues.correct_answer = null;
      }

      await updatePlacementTestQuestion(trimmedValues);
      messageApi.success({
        content: "Cập nhật câu hỏi test đầu vào thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/placement-test-questions");
    } catch (error) {
      console.error("Lỗi khi cập nhật câu hỏi test đầu vào:", error);
      messageApi.error({
        content: "Cập nhật câu hỏi test đầu vào thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchTestQuestionData = async () => {
    try {
      const res = await getPlacementTestQuestionById(id);

      // Convert options array to text format for editing
      let optionsText = '';
      if (res.data.options) {
        if (Array.isArray(res.data.options)) {
          optionsText = res.data.options.join('\n');
        } else if (typeof res.data.options === 'object') {
          optionsText = Object.values(res.data.options).join('\n');
        }
      }

      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
        options: optionsText,
      });
      // Đã loại bỏ section - không cần set state này nữa
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu câu hỏi test đầu vào!",
        style: {
          marginTop: '8vh',
        }
      });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (id) fetchTestQuestionData();
    fetchPlacementTests();
  }, [id]);

  // Đã loại bỏ reading passages - không cần function này nữa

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
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT CÂU HỎI TRẮC NGHIỆM TEST ĐẦU VÀO</span>}>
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
                label="Bài test đầu vào"
                name="placement_test_id"
                rules={[
                  { required: true, message: "Vui lòng chọn bài test đầu vào!" },
                ]}
              >
                <Select
                  placeholder="Chọn bài test đầu vào"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {placementTests.map((placementTest) => (
                    <Select.Option key={placementTest.id} value={placementTest.id}>
                      {placementTest.title}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item
                label="Kỹ năng"
                name="skill"
                rules={[{ required: true, message: "Vui lòng chọn kỹ năng!" }]}
              >
                <Select>
                  <Select.Option value="listening">Nghe (YouTube chung)</Select.Option>
                  <Select.Option value="reading">Đọc</Select.Option>
                  <Select.Option value="writing">Viết</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item
                label="Loại câu hỏi"
                name="question_type"
                rules={[{ required: true, message: "Vui lòng chọn loại câu hỏi!" }]}
              >
                <Select>
                  <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
                  <Select.Option value="fill_blank">Điền vào chỗ trống</Select.Option>
                  <Select.Option value="writing">Viết đoạn văn (≤ 200 chữ)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Thứ tự"
                name="order_index"
              >
                <InputNumber
                  min={1}
                  max={1000}
                  style={{ width: "100%" }}
                  placeholder="Nhập thứ tự hiển thị"
                />
              </Form.Item>
            </Col>

            {selectedQuestionType === "writing" && (
              <Col span={12}>
                <Form.Item label="Giới hạn số chữ tối đa" name="max_words">
                  <InputNumber min={20} max={500} style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            )}

            {selectedSkill === "reading" && (
              <Col span={24}>
                <Form.Item
                  label="Đoạn văn đọc hiểu (tùy chọn - hiển thị bên trái)"
                  name="reading_passage"
                >
                  <Input.TextArea
                    rows={4}
                    placeholder="Nhập đoạn văn Reading nếu câu hỏi thuộc bài đọc"
                  />
                </Form.Item>
              </Col>
            )}

            <Col span={24}>
              <Form.Item
                label={selectedQuestionType === "writing" ? "Đề bài viết" : "Câu hỏi"}
                name="question_text"
                rules={[
                  { required: true, message: "Vui lòng nhập câu hỏi!" },
                ]}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="Nhập nội dung câu hỏi"
                />
              </Form.Item>
            </Col>

            {selectedQuestionType === "multiple_choice" && (
              <Col span={24}>
                <Form.Item
                  label="Các lựa chọn trắc nghiệm (mỗi dòng một lựa chọn)"
                  name="options"
                  rules={[
                    { required: true, message: "Vui lòng nhập các lựa chọn trắc nghiệm!" },
                  ]}
                >
                  <Input.TextArea
                    rows={4}
                    placeholder="Nhập các lựa chọn trắc nghiệm, mỗi dòng một lựa chọn&#10;Ví dụ:&#10;Hanoi&#10;Ho Chi Minh City&#10;Da Nang&#10;Hue"
                  />
                </Form.Item>
              </Col>
            )}

            {selectedQuestionType !== "writing" && (
              <Col span={24}>
                <Form.Item
                  label={
                    selectedQuestionType === "fill_blank"
                      ? "Đáp án đúng (chữ/cụm từ chính xác)"
                      : "Đáp án đúng (A, B, C, D)"
                  }
                  name="correct_answer"
                  rules={[
                    { required: true, message: "Vui lòng nhập đáp án đúng!" },
                  ]}
                >
                  <Input
                    placeholder={
                      selectedQuestionType === "fill_blank"
                        ? "Ví dụ: has been working"
                        : "Nhập đáp án đúng (A, B, C, hoặc D)"
                    }
                  />
                </Form.Item>
              </Col>
            )}

            <Col span={24}>
              <Form.Item
                label={
                  selectedQuestionType === "writing"
                    ? "Đáp án mẫu / Tiêu chí chấm"
                    : "Giải thích"
                }
                name="explanation"
              >
                <Input.TextArea
                  rows={3}
                  placeholder="Nhập giải thích cho đáp án hoặc bài viết mẫu"
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button
              type="primary"
              ghost
              htmlType="submit"
            >
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/placement-test-questions")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
