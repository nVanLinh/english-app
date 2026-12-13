import React, { useEffect, useState } from "react";
import { Card, Descriptions, Typography, Tag, Button, Spin, message, Drawer, Form, InputNumber, Input, Select } from "antd";
import { useParams } from "react-router-dom";
import { reviewPlacementTestResult } from "../../../api/placementTestResult";
import { getLevelDisplayName, getLevelTagColor } from "../../../utils/levelUtils";

const { Text } = Typography;

export default function ViewPlacementTestResultPage({ open, onClose, result: propResult, onUpdated }) {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [result, setResult] = useState(propResult);
  const [form] = Form.useForm();
  const [messageApi, contextMessage] = message.useMessage();

  const getScoreColor = (score) => {
    if (score >= 80) return "green";
    if (score >= 60) return "blue";
    if (score >= 40) return "orange";
    return "red";
  };

  const formatTime = (time) => {
    if (!time) return "-";
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (propResult) {
      setResult(propResult);
      form.setFieldsValue({
        writing_score: propResult.writing_score ?? undefined,
        writing_feedback: propResult.writing_feedback || "",
        determined_level: propResult.determined_level || undefined,
      });
    }
    setLoading(false);
  }, [id, propResult, form]);

  const handleReviewSubmit = async (values) => {
    if (!result?.id) return;
    setSavingReview(true);
    try {
      const res = await reviewPlacementTestResult(result.id, values);
      const updated = res?.data || res;
      if (updated && updated.id) {
        setResult((prev) => ({ ...prev, ...updated }));
      }
      messageApi.success("Đã lưu kết quả chấm bài viết!");
      if (onUpdated) onUpdated();
    } catch (error) {
      console.error("Error reviewing placement test writing:", error);
      messageApi.error("Không thể lưu kết quả chấm bài viết!");
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!open) return null;

  return (
    <Drawer
      title="Chi tiết kết quả test đầu vào"
      open={open}
      onClose={onClose}
      footer={null}
      width={600}
      destroyOnClose
    >
      <div style={{ padding: "0" }}>
        <Card title="Thông tin học viên" style={{ marginBottom: "16px" }}>
          <Descriptions column={2} bordered>
            <Descriptions.Item label="Tên học viên">
              <Text strong>{result?.User?.fullname || "-"}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {result?.User?.email || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Tên tài khoản">
              {result?.User?.username || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày làm bài">
              {result?.completed_at
                ? new Date(result.completed_at).toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })
                : "-"}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Thông tin bài test" style={{ marginBottom: "16px" }}>
          <Descriptions column={2} bordered>
            <Descriptions.Item label="Tên bài test">
              <Text strong>{result?.PlacementTest?.title || "-"}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Tổng số câu hỏi">
              {result?.total_questions || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Số câu trả lời đúng">
              {result?.correct_answers || "-"}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Kết quả test (Tự động chấm Nghe + Đọc + Viết điền từ)" style={{ marginBottom: "16px" }}>
          <Descriptions column={2} bordered>
            <Descriptions.Item label="Điểm tổng (%)">
              <Tag color={getScoreColor(result?.score)} style={{ fontSize: "16px", padding: "4px 12px" }}>
                {result?.score ?? 0}%
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trình độ CEFR">
              <Tag color={getLevelTagColor(result?.determined_level)} style={{ fontSize: "16px", padding: "4px 12px" }}>
                {getLevelDisplayName(result?.determined_level)}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Thời gian làm bài">
              <Text strong>{formatTime(result?.time_taken)}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái bài Viết">
              <Tag color={result?.review_status === "reviewed" ? "green" : result?.review_status === "pending" ? "gold" : "default"}>
                {result?.review_status === "reviewed" ? "Đã chấm" : result?.review_status === "pending" ? "Chờ chấm" : "Không áp dụng"}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
          {result?.skill_scores && (
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              {result.skill_scores.listening && (
                <Tag color="blue">
                  Nghe: {result.skill_scores.listening.correct}/{result.skill_scores.listening.total}
                </Tag>
              )}
              {result.skill_scores.reading && (
                <Tag color="green">
                  Đọc: {result.skill_scores.reading.correct}/{result.skill_scores.reading.total}
                </Tag>
              )}
              {result.skill_scores.writing && (
                <Tag color="purple">
                  Viết (điền từ): {result.skill_scores.writing.correct}/{result.skill_scores.writing.total}
                </Tag>
              )}
            </div>
          )}
        </Card>

        {result?.writing_answer && (
          <Card title="Bài Viết tự luận của học viên (tối đa 200 chữ) & Chấm điểm thủ công" style={{ marginBottom: "16px" }}>
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: 6,
                padding: 12,
                whiteSpace: "pre-line",
                marginBottom: 16,
              }}
            >
              {result.writing_answer}
            </div>
            <Form form={form} layout="vertical" onFinish={handleReviewSubmit}>
              <Form.Item
                label="Điểm bài Viết (thang 0 - 10)"
                name="writing_score"
                rules={[{ required: true, message: "Vui lòng nhập điểm bài Viết!" }]}
              >
                <InputNumber min={0} max={10} step={0.5} style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="Nhận xét của giảng viên" name="writing_feedback">
                <Input.TextArea rows={3} placeholder="Nhập nhận xét chi tiết về ngữ pháp, từ vựng, bố cục..." />
              </Form.Item>
              <Form.Item label="Điều chỉnh trình độ CEFR (tùy chọn)" name="determined_level">
                <Select>
                  <Select.Option value="a1">A1 (Sơ cấp)</Select.Option>
                  <Select.Option value="a2">A2 (Sơ trung cấp)</Select.Option>
                  <Select.Option value="b1">B1 (Trung cấp)</Select.Option>
                  <Select.Option value="b2">B2 (Trung cao cấp)</Select.Option>
                </Select>
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={savingReview}>
                Lưu điểm & Nhận xét
              </Button>
            </Form>
          </Card>
        )}
        {contextMessage}

        {/* {result?.answers && result?.answers.length > 0 && (
          <Card title="Chi tiết câu trả lời">
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              {result?.answers.map((answer, index) => (
                <Card 
                  key={index} 
                  size="small" 
                  style={{ marginBottom: "8px" }}
                  title={`Câu ${index + 1}`}
                >
                  <Descriptions column={1} size="small">
                    <Descriptions.Item label="Câu hỏi">
                      {answer?.question_text}
                    </Descriptions.Item>
                    <Descriptions.Item label="Đáp án đúng">
                      <Text type="success">{answer?.correct_answer}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Đáp án học viên">
                      <Text type={answer?.is_correct ? "success" : "danger"}>
                        {answer?.user_answer}
                      </Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Kết quả">
                      <Tag color={answer?.is_correct ? "green" : "red"}>
                        {answer?.is_correct ? "Đúng" : "Sai"}
                      </Tag>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              ))}
            </div>
          </Card>
        )} */}
      </div>
    </Drawer>
  );
}
