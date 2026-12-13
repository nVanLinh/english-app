import React, { useEffect, useState } from "react";
import { Drawer, Descriptions, Tag, Card, Form, InputNumber, Input, Button, message } from "antd";
import { updateExerciseAnswer } from "../../../api/exerciseAnswer";

export default function ViewExerciseAnswerPage({ open, onClose, exerciseAnswer, onUpdated }) {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [messageApi, contextMessage] = message.useMessage();

  useEffect(() => {
    if (exerciseAnswer) {
      form.setFieldsValue({
        score: exerciseAnswer.score ?? undefined,
        feedback: exerciseAnswer.feedback || "",
      });
    }
  }, [exerciseAnswer, form]);

  const handleGradeSubmit = async (values) => {
    if (!exerciseAnswer?.id) return;
    setSaving(true);
    try {
      await updateExerciseAnswer({
        id: exerciseAnswer.id,
        score: values.score,
        feedback: values.feedback,
        review_status: "reviewed",
        is_correct: Number(values.score) >= 6,
      });
      messageApi.success("Đã lưu điểm & nhận xét!");
      if (onUpdated) onUpdated();
    } catch (error) {
      console.error("Error grading answer:", error);
      messageApi.error("Không thể lưu kết quả chấm!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      title="Chi tiết câu trả lời & Chấm bài"
      width={540}
      placement="right"
      onClose={onClose}
      open={open}
      destroyOnClose
    >
      {exerciseAnswer && (
        <>
          <Descriptions column={1} bordered style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Học viên">
              {exerciseAnswer.user_name || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Câu hỏi">
              {exerciseAnswer.question_text || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Bài làm">
              <div style={{ whiteSpace: "pre-line" }}>{exerciseAnswer.answer_text || "-"}</div>
            </Descriptions.Item>
            <Descriptions.Item label="Kết quả">
              {exerciseAnswer.review_status === "pending" ? (
                <Tag color="gold">Chờ chấm</Tag>
              ) : exerciseAnswer.review_status === "reviewed" ? (
                <Tag color="green">Đã chấm ({exerciseAnswer.score}/10)</Tag>
              ) : exerciseAnswer.is_correct ? (
                <Tag color="green">Đúng</Tag>
              ) : (
                <Tag color="red">Sai</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Nộp vào lúc">
              {exerciseAnswer.submitted_at
                ? new Date(exerciseAnswer.submitted_at).toLocaleString("vi-VN")
                : "-"}
            </Descriptions.Item>
          </Descriptions>

          <Card size="small" title="Chấm điểm & Nhận xét thủ công (Admin)">
            <Form form={form} layout="vertical" onFinish={handleGradeSubmit}>
              <Form.Item
                label="Điểm (thang 0 - 10, >= 6 là đạt)"
                name="score"
                rules={[{ required: true, message: "Vui lòng nhập điểm!" }]}
              >
                <InputNumber min={0} max={10} step={0.5} style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="Nhận xét chi tiết" name="feedback">
                <Input.TextArea rows={3} placeholder="Nhập nhận xét cho học viên..." />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={saving}>
                Lưu điểm & Nhận xét
              </Button>
            </Form>
          </Card>
        </>
      )}
      {contextMessage}
    </Drawer>
  );
}
