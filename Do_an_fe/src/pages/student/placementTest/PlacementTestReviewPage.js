import React, { useState, useEffect } from "react";
import {
  Layout,
  Card,
  Button,
  Typography,
  message,
  Row,
  Col,
  Divider,
  Spin,
  Tag,
} from "antd";
import {
  ArrowLeftOutlined,
  TrophyOutlined,
  BookOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { getLevelDisplayName, getLevelHexColor } from "../../../utils/levelUtils";

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const SKILL_LABEL = {
  listening: "Nghe (Listening)",
  reading: "Đọc (Reading)",
  writing: "Viết (Writing)",
};

const PlacementTestReviewPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [messageApi, contextMessage] = message.useMessage();

  const [loading] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [originalQuestions, setOriginalQuestions] = useState([]);

  useEffect(() => {
    if (location.state?.testResult && location.state?.originalQuestions) {
      setTestResult(location.state.testResult);
      setOriginalQuestions(location.state.originalQuestions);
    } else {
      messageApi.error({
        content: "Không có dữ liệu kết quả test",
        duration: 3,
      });
      navigate("/placement-test");
    }
  }, [location.state, navigate, messageApi]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <Layout className="min-h-screen bg-gray-50">
        <Content className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center h-96">
            <Spin size="large" />
          </div>
        </Content>
      </Layout>
    );
  }

  if (!testResult || !originalQuestions.length) {
    return (
      <Layout className="min-h-screen bg-gray-50">
        <Content className="container mx-auto px-4 py-8">
          <Card className="text-center max-w-2xl mx-auto">
            <Title level={3}>Không có dữ liệu kết quả</Title>
            <Button type="primary" onClick={() => navigate("/placement-test")}>
              Quay lại
            </Button>
          </Card>
        </Content>
      </Layout>
    );
  }

  const levelColor = getLevelHexColor(testResult.determined_level);
  const skillScores = testResult.skill_scores || {};

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Content className="container mx-auto px-4 !py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate("/placement-test")}
              className="mb-4"
            >
              Quay lại
            </Button>

            <Card className="text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <TrophyOutlined style={{ color: levelColor, fontSize: "32px" }} />
                <Title level={2} style={{ color: levelColor, marginBottom: 0 }}>
                  Kết quả bài test đầu vào
                </Title>
              </div>

              <Paragraph className="text-lg mb-4">
                Trình độ của bạn được xác định là:{" "}
                <Text strong style={{ color: levelColor, fontSize: "24px" }}>
                  {getLevelDisplayName(testResult.determined_level)}
                </Text>
              </Paragraph>

              <Row gutter={[16, 16]} className="mb-6">
                <Col xs={24} sm={8}>
                  <Card className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{testResult.score}%</div>
                    <div className="text-gray-600">Điểm tổng hợp</div>
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {testResult.correct_answers}/{testResult.total_questions}
                    </div>
                    <div className="text-gray-600">Câu đúng (Nghe + Đọc + Điền từ)</div>
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card className="text-center">
                    <div className="text-3xl font-bold text-orange-600">
                      {formatTime(testResult.time_taken)}
                    </div>
                    <div className="text-gray-600">Thời gian</div>
                  </Card>
                </Col>
              </Row>

              {/* Thống kê theo 3 kỹ năng */}
              {(skillScores.listening || skillScores.reading || skillScores.writing) && (
                <Row gutter={[16, 16]} className="mb-6 text-left">
                  <Col xs={24} md={8}>
                    <Card size="small" title="🎧 Kỹ năng Nghe">
                      <div>
                        Đúng:{" "}
                        <strong>
                          {skillScores.listening?.correct ?? 0}/{skillScores.listening?.total ?? 0}
                        </strong>{" "}
                        ({skillScores.listening?.percent ?? 0}%)
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card size="small" title="📖 Kỹ năng Đọc">
                      <div>
                        Đúng:{" "}
                        <strong>
                          {skillScores.reading?.correct ?? 0}/{skillScores.reading?.total ?? 0}
                        </strong>{" "}
                        ({skillScores.reading?.percent ?? 0}%)
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card size="small" title="✍️ Kỹ năng Viết">
                      <div>
                        Điền từ:{" "}
                        <strong>
                          {skillScores.writing?.correct ?? 0}/{skillScores.writing?.total ?? 0}
                        </strong>
                      </div>
                      <div className="mt-1">
                        Bài viết đoạn:{" "}
                        <Tag color={testResult.review_status === "reviewed" ? "green" : "gold"}>
                          {testResult.review_status === "reviewed"
                            ? `${testResult.writing_score}/10`
                            : "Chờ Admin chấm"}
                        </Tag>
                      </div>
                    </Card>
                  </Col>
                </Row>
              )}

              <div className="flex justify-center gap-4">
                <Button
                  type="primary"
                  size="large"
                  onClick={() => navigate("/courses")}
                  icon={<BookOutlined />}
                >
                  Xem khóa học phù hợp
                </Button>
                <Button size="large" onClick={() => navigate("/placement-test")}>
                  Làm lại bài test
                </Button>
              </div>
            </Card>
          </div>

          <Divider />

          <div className="mb-6">
            <Title level={3} className="text-center mb-6">
              Chi tiết kết quả từng câu hỏi
            </Title>

            {testResult.answer_details?.map((answerDetail, index) => {
              const originalQuestion = originalQuestions.find(
                (q) => q.id === answerDetail.question_id
              );
              if (!originalQuestion) return null;

              let normalizedOptions = [];
              if (originalQuestion.options) {
                if (Array.isArray(originalQuestion.options)) {
                  normalizedOptions = originalQuestion.options.map((option, idx) => ({
                    key: String.fromCharCode(65 + idx),
                    value: typeof option === "object" && option !== null && option.value ? option.value : option,
                  }));
                } else if (typeof originalQuestion.options === "object") {
                  normalizedOptions = Object.entries(originalQuestion.options).map(([key, value]) => ({
                    key,
                    value: typeof value === "object" && value !== null && value.value ? value.value : value,
                  }));
                }
              }

              const qSkill = answerDetail.skill || originalQuestion.skill || "reading";
              const qType = answerDetail.question_type || originalQuestion.question_type || "multiple_choice";

              return (
                <Card
                  key={answerDetail.question_id}
                  className="mb-6 shadow-md border-0 rounded-xl overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                        {index + 1}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-0">
                        {answerDetail.question_text}
                      </h3>
                    </div>
                    <Tag color="blue">{SKILL_LABEL[qSkill] || qSkill}</Tag>
                  </div>

                  <div className="p-6">
                    {originalQuestion.reading_passage && (
                      <div className="mb-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                        <h4 className="text-sm font-semibold text-blue-800 mb-2">
                          📖 Đoạn văn đọc hiểu:
                        </h4>
                        <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {originalQuestion.reading_passage}
                        </div>
                      </div>
                    )}

                    {qType === "writing" ? (
                      <div className="space-y-3 mb-4">
                        <div className="p-4 bg-purple-50 border-l-4 border-purple-400 rounded-lg">
                          <div className="text-sm font-semibold text-purple-800 mb-2">
                            ✍️ Bài viết của bạn (Tối đa {answerDetail.max_words || 200} chữ):
                          </div>
                          <div className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                            {answerDetail.user_answer || testResult.writing_answer || "(Chưa viết bài)"}
                          </div>
                        </div>
                        <div className="p-3 bg-amber-50 border-l-4 border-amber-400 rounded-lg">
                          <span className="font-semibold text-amber-800">
                            {testResult.review_status === "reviewed"
                              ? `Điểm bài viết: ${testResult.writing_score}/10 — Nhận xét: ${testResult.writing_feedback || "Không có"}`
                              : "Đang chờ Admin chấm điểm bài viết."}
                          </span>
                        </div>
                      </div>
                    ) : normalizedOptions.length > 0 ? (
                      <div className="space-y-3 mb-4">
                        {normalizedOptions.map((option) => {
                          const isSelected = answerDetail.user_answer === option.key;
                          const result = answerDetail.is_correct;
                          const isCorrect = result === true && isSelected;
                          const isWrong = result === false && isSelected;
                          const correctAnswers =
                            answerDetail.correct_answer?.toString().split("|").map((ans) => ans.trim()) || [];
                          const isCorrectAnswer = correctAnswers.includes(option.key);
                          const isNotAnswered = !answerDetail.user_answer;

                          return (
                            <div
                              key={option.key}
                              className={`p-3 rounded-lg border-2 ${
                                isCorrect || isCorrectAnswer
                                  ? "border-green-500 bg-green-50"
                                  : isWrong
                                  ? "border-red-500 bg-red-50"
                                  : isNotAnswered
                                  ? "border-orange-300 bg-orange-50"
                                  : "border-gray-200 bg-gray-50"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-lg">{option.key}.</span>
                                <span className="text-gray-700">{option.value}</span>
                                {isSelected && (
                                  <span
                                    className={`ml-auto text-sm font-semibold ${
                                      answerDetail.is_correct ? "text-green-600" : "text-red-600"
                                    }`}
                                  >
                                    {answerDetail.is_correct ? "✅ Đáp án của bạn" : "❌ Đáp án của bạn"}
                                  </span>
                                )}
                                {isCorrectAnswer && !isSelected && (
                                  <span className="ml-auto text-sm font-semibold text-green-600">
                                    ✓ Đáp án đúng
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-3 mb-4">
                        <div
                          className={`p-3 rounded-lg border-l-4 ${
                            !answerDetail.user_answer
                              ? "bg-orange-50 border-orange-400"
                              : answerDetail.is_correct
                              ? "bg-green-50 border-green-400"
                              : "bg-red-50 border-red-400"
                          }`}
                        >
                          <span className="font-semibold mr-2">
                            {!answerDetail.user_answer
                              ? "⚠️ Chưa trả lời"
                              : answerDetail.is_correct
                              ? "✅ Đúng"
                              : "❌ Sai"}
                          </span>
                          <span>
                            Đáp án của bạn: <strong>{answerDetail.user_answer || "Chưa trả lời"}</strong>
                          </span>
                        </div>
                        <div className="p-3 bg-blue-50 border-l-4 border-blue-400 rounded-lg">
                          <span className="text-blue-700 font-medium">
                            📝 Đáp án đúng: {answerDetail.correct_answer}
                          </span>
                        </div>
                      </div>
                    )}

                    {answerDetail.explanation && (
                      <div className="p-4 bg-purple-50 border-l-4 border-purple-400 rounded-lg">
                        <h4 className="text-sm font-semibold text-purple-800 mb-1">
                          💡 {qType === "writing" ? "Bài viết mẫu / Gợi ý:" : "Giải thích:"}
                        </h4>
                        <p className="text-sm text-purple-700 leading-relaxed whitespace-pre-line mb-0">
                          {answerDetail.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </Content>
      {contextMessage}
    </Layout>
  );
};

export default PlacementTestReviewPage;
