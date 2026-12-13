import React, { useState, useEffect, useMemo } from "react";
import {
  Layout,
  Card,
  Button,
  Radio,
  Input,
  Progress,
  Typography,
  Result,
  Space,
  Divider,
  Row,
  Col,
  Spin,
  Modal,
  Steps,
  Tag,
} from "antd";
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  TrophyOutlined,
  BookOutlined,
  ThunderboltOutlined,
  LockOutlined,
  ExclamationCircleOutlined,
  SoundOutlined,
  ReadOutlined,
  EditOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getQuestionsForTest } from "../../../api/placementTestQuestion";
import { submitPlacementTestResult } from "../../../api/placementTestResult";
import { getAllPlacementTest } from "../../../api/placementTest";
import useNotificationModal from "../../../hooks/useNotificationModal";
import {
  getLevelDisplayName,
  getLevelHexColor,
  countWords,
  clampTextByWords,
  extractYoutubeId,
} from "../../../utils/levelUtils";

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const SKILL_META = {
  listening: {
    key: "listening",
    title: "Kỹ năng Nghe",
    shortTitle: "Nghe (Listening)",
    icon: <SoundOutlined />,
    description: "Xem video YouTube ở bên trái và cuộn chuột danh sách câu hỏi bên phải để trả lời.",
  },
  reading: {
    key: "reading",
    title: "Kỹ năng Đọc",
    shortTitle: "Đọc (Reading)",
    icon: <ReadOutlined />,
    description: "Đọc kỹ đoạn văn và trả lời các câu hỏi đọc hiểu tương ứng.",
  },
  writing: {
    key: "writing",
    title: "Kỹ năng Viết",
    shortTitle: "Viết (Writing)",
    icon: <EditOutlined />,
      description: "Gồm 2 khu vực: (1) Điền vào chỗ trống và (2) Đề thi viết đoạn văn giới hạn chữ.",
  },
};

const PlacementTestPage = () => {
  const navigate = useNavigate();
  const { warning, error, success, NotificationModalComponent } = useNotificationModal();

  // State
  const [testLoading, setTestLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [skillSteps, setSkillSteps] = useState(["listening", "reading", "writing"]);
  const [currentSkillIndex, setCurrentSkillIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [placementTests, setPlacementTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [originalQuestions, setOriginalQuestions] = useState([]);

  // Modals
  const [showUnansweredModal, setShowUnansweredModal] = useState(false);
  const [unansweredMessage, setUnansweredMessage] = useState("");
  const [showNextSkillModal, setShowNextSkillModal] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchPlacementTests = async () => {
    try {
      const response = await getAllPlacementTest({ page: 1, limit: 20, is_active: true });
      const list = response.data.data || [];
      setPlacementTests(list);
      if (list.length > 0) {
        setSelectedTestId(list[0].id);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách bài test:", err);
      error("Không thể tải danh sách bài test");
    }
  };

  const startTest = async () => {
    if (!selectedTestId) {
      warning("Vui lòng chọn bài test");
      return;
    }

    try {
      setTestLoading(true);
      const response = await getQuestionsForTest({
        placement_test_id: selectedTestId,
        page: 1,
        limit: 200,
      });

      const questionsData = response?.data?.data || [];
      if (questionsData.length > 0) {
        const skillOrderMap = { listening: 1, reading: 2, writing: 3 };
        const sortedQuestions = [...questionsData].sort((a, b) => {
          const sa = skillOrderMap[a.skill || "reading"] || 9;
          const sb = skillOrderMap[b.skill || "reading"] || 9;
          if (sa !== sb) return sa - sb;
          return (a.order_index || a.id) - (b.order_index || b.id);
        });

        const normalizedQuestions = sortedQuestions.map((question) => {
          let normalizedOptions = [];
          if (question.options) {
            if (Array.isArray(question.options)) {
              normalizedOptions = question.options.map((option, index) => ({
                key: String.fromCharCode(65 + index),
                value: option,
              }));
            } else if (typeof question.options === "object") {
              normalizedOptions = Object.entries(question.options).map(([key, value]) => ({
                key,
                value,
              }));
            }
          }

          return {
            ...question,
            skill: question.skill || "reading",
            question_type:
              question.question_type ||
              (normalizedOptions.length > 0 ? "multiple_choice" : "fill_blank"),
            options: normalizedOptions,
          };
        });

        const availableSkills = ["listening", "reading", "writing"].filter((sk) =>
          normalizedQuestions.some((q) => q.skill === sk)
        );

        setQuestions(normalizedQuestions);
        setOriginalQuestions(normalizedQuestions);
        setSkillSteps(availableSkills.length > 0 ? availableSkills : ["reading"]);
        setCurrentSkillIndex(0);

        const selectedTest = placementTests.find((t) => t.id === selectedTestId);
        const timeLimitInSeconds = selectedTest?.time_limit
          ? selectedTest.time_limit * 60
          : 1800;

        setTestStarted(true);
        setStartTime(Date.now());
        setTimeLeft(timeLimitInSeconds);
        setAnswers({});
      } else {
        warning("Không có câu hỏi nào trong bài test này");
      }
    } catch (err) {
      console.error("Lỗi khi bắt đầu test:", err);
      error("Không thể bắt đầu bài test");
    } finally {
      setTestLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const getMissingQuestionsInSkill = (skillKey) => {
    const stepQs = questions.filter((q) => q.skill === skillKey);
    if (skillKey === "writing") {
      const fillQs = stepQs.filter((q) => q.question_type !== "writing");
      const essayQs = stepQs.filter((q) => q.question_type === "writing");
      const missing = [];
      fillQs.forEach((q, idx) => {
        const val = answers[q.id];
        if (!val || val.toString().trim() === "") {
          missing.push({ id: q.id, label: `Khu vực 1 - Câu ${idx + 1}` });
        }
      });
      essayQs.forEach((q, idx) => {
        const val = answers[q.id];
        if (!val || val.toString().trim() === "") {
          missing.push({
            id: q.id,
            label:
              essayQs.length > 1
                ? `Khu vực 2 - Đề ${idx + 1}`
                : "Khu vực 2 - Bài viết đoạn văn",
          });
        }
      });
      return missing;
    }

    const missing = [];
    stepQs.forEach((q, idx) => {
      const val = answers[q.id];
      if (!val || val.toString().trim() === "") {
        missing.push({ id: q.id, label: `Câu ${idx + 1}` });
      }
    });
    return missing;
  };

  const validateCurrentPageBeforeProceed = (isSubmitting = false) => {
    const activeSkill = skillSteps[currentSkillIndex] || "reading";
    const meta = SKILL_META[activeSkill] || SKILL_META.reading;
    const missing = getMissingQuestionsInSkill(activeSkill);
    if (missing.length > 0) {
      const listPreview = missing.map((m) => m.label).join(", ");
      const actionText = isSubmitting ? "nộp bài" : "chuyển sang phần kế tiếp";
      setUnansweredMessage(
        `Bạn còn ${missing.length} câu chưa hoàn thành ở phần ${meta.title} (${listPreview}). Vui lòng hoàn thành hết trong trang này trước khi ${actionText}!`
      );
      setShowUnansweredModal(true);
      const firstEl = document.getElementById(`pt-q-${missing[0].id}`);
      if (firstEl) {
        firstEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }
    return true;
  };

  const handleRequestNextSkill = () => {
    if (!validateCurrentPageBeforeProceed(false)) {
      return;
    }
    setShowNextSkillModal(true);
  };

  const handleConfirmNextSkill = () => {
    setShowNextSkillModal(false);
    if (currentSkillIndex < skillSteps.length - 1) {
      setCurrentSkillIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmitTest = async (forceSubmit = false) => {
    if (!forceSubmit && !validateCurrentPageBeforeProceed(true)) {
      return;
    }

    const writingEssayQuestion = questions.find((q) => q.question_type === "writing");
    const writingAnswer = writingEssayQuestion
      ? (answers[writingEssayQuestion.id] || "").toString().trim()
      : null;

    try {
      setTestLoading(true);
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);

      const response = await submitPlacementTestResult({
        user_id: user.id,
        placement_test_id: selectedTestId,
        answers,
        writing_answer: writingAnswer,
        time_taken: timeTaken,
      });

      setTestResult(response.data);
      setTestCompleted(true);
      setTestStarted(false);

      const updatedUser = { ...user, level: response.data.determined_level };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      success("Nộp bài test thành công!");
    } catch (err) {
      console.error("Lỗi khi nộp bài test:", err);
      error("Có lỗi xảy ra khi nộp bài test");
    } finally {
      setTestLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Hiệu ứng đếm ngược thời gian
  useEffect(() => {
    let interval = null;
    if (testStarted && timeLeft > 0 && !testCompleted) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && testStarted) {
      handleSubmitTest(true);
    }
    return () => clearInterval(interval);
  }, [testStarted, timeLeft, testCompleted]);

  useEffect(() => {
    fetchPlacementTests();
  }, []);

  const selectedTestObj = useMemo(
    () => placementTests.find((t) => t.id === selectedTestId),
    [placementTests, selectedTestId]
  );

  // Màn hình kết quả sau khi nộp
  if (testCompleted && testResult) {
    const levelColor = getLevelHexColor(testResult.determined_level);
    return (
      <Layout className="min-h-screen bg-gray-50">
        <Content className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <Result
              icon={<TrophyOutlined style={{ color: levelColor }} />}
              title={
                <Title level={2} style={{ color: levelColor }}>
                  Chúc mừng! Bạn đã hoàn thành bài test
                </Title>
              }
              subTitle={
                <div className="text-center">
                  <Paragraph className="text-lg mb-4">
                    Trình độ của bạn được xác định là:{" "}
                    <Text strong style={{ color: levelColor, fontSize: "22px" }}>
                      {getLevelDisplayName(testResult.determined_level)}
                    </Text>
                  </Paragraph>

                  {testResult.review_status === "pending" && (
                    <Tag color="gold" className="mb-4 px-3 py-1 text-sm">
                      ⏳ Phần Viết đoạn văn đã được ghi nhận và đang chờ Admin chấm bổ sung
                    </Tag>
                  )}

                  <Row gutter={[16, 16]} className="mt-4">
                    <Col xs={24} sm={8}>
                      <Card className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {testResult.score}%
                        </div>
                        <div className="text-gray-600">Điểm trắc nghiệm & điền từ</div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card className="text-center">
                        <div className="text-3xl font-bold text-green-600">
                          {testResult.correct_answers}/{testResult.total_questions}
                        </div>
                        <div className="text-gray-600">Số câu đúng (tự động chấm)</div>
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
                </div>
              }
              extra={[
                <Button
                  key="courses"
                  type="primary"
                  size="large"
                  onClick={() => navigate("/courses")}
                  icon={<BookOutlined />}
                >
                  Xem khóa học phù hợp
                </Button>,
                <Button
                  key="review"
                  size="large"
                  onClick={() =>
                    navigate("/placement-test/review", {
                      state: {
                        testResult,
                        originalQuestions,
                      },
                    })
                  }
                  icon={<CheckCircleOutlined />}
                >
                  Xem lại kết quả
                </Button>,
                <Button
                  key="retry"
                  size="large"
                  onClick={() => {
                    const timeLimitInSeconds = selectedTestObj?.time_limit
                      ? selectedTestObj.time_limit * 60
                      : 1800;
                    setTestCompleted(false);
                    setTestResult(null);
                    setQuestions([]);
                    setAnswers({});
                    setCurrentSkillIndex(0);
                    setTimeLeft(timeLimitInSeconds);
                  }}
                >
                  Làm lại bài test
                </Button>,
              ]}
            />
          </div>
        </Content>
        <NotificationModalComponent />
      </Layout>
    );
  }

  // Màn hình đang làm bài (3 trang nối tiếp: Nghe -> Đọc -> Viết, một chiều)
  if (testStarted && questions.length > 0) {
    const activeSkill = skillSteps[currentSkillIndex] || "reading";
    const meta = SKILL_META[activeSkill] || SKILL_META.reading;
    const stepQuestions = questions.filter((q) => q.skill === activeSkill);
    const isLastSkill = currentSkillIndex === skillSteps.length - 1;

    const answeredInSkill = stepQuestions.filter((q) => {
      const val = answers[q.id];
      return val && val.toString().trim() !== "";
    }).length;
    const unansweredInSkill = stepQuestions.length - answeredInSkill;

    const rawVideoUrl =
      selectedTestObj?.video_url || stepQuestions[0]?.placement_test_video_url || "";
    const youtubeId = extractYoutubeId(rawVideoUrl);

    const renderQuestionInput = (q) => {
      if (q.question_type === "multiple_choice" && q.options?.length > 0) {
        return (
          <Radio.Group
            value={answers[q.id]}
            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
            className="w-full"
          >
            <Space direction="vertical" size="small" className="w-full">
              {q.options.map((option) => (
                <div
                  key={option.key}
                  className={`p-3 rounded-lg border transition-all duration-150 ${
                    answers[q.id] === option.key
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <Radio value={option.key} className="w-full">
                    <span className="ml-2 text-gray-800 text-base">
                      {option.key}. {option.value}
                    </span>
                  </Radio>
                </div>
              ))}
            </Space>
          </Radio.Group>
        );
      }

      if (q.question_type === "writing") {
        const maxWords = q.max_words || 200;
        const currentText = answers[q.id] || "";
        const wc = countWords(currentText);
        return (
          <div>
            <Input.TextArea
              rows={8}
              placeholder={`Nhập bài viết của bạn tại đây ...`}
              value={currentText}
              onChange={(e) => {
                const clamped = clampTextByWords(e.target.value, maxWords);
                handleAnswerChange(q.id, clamped);
              }}
              className="text-base leading-relaxed"
            />
            <div className="flex justify-between items-center mt-2 text-sm">
              <span className="text-gray-500">
                Bài viết sẽ được lưu lại để giảng viên/Admin chấm bổ sung.
              </span>
              <span
                className={`font-semibold ${
                  wc >= maxWords ? "text-red-600" : "text-blue-600"
                }`}
              >
                {wc} / {maxWords} chữ
              </span>
            </div>
          </div>
        );
      }

      // fill_blank
      return (
        <Input
          size="large"
          placeholder="Nhập đáp án của bạn..."
          value={answers[q.id] || ""}
          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
        />
      );
    };

    // Lấy danh sách đoạn văn duy nhất cho trang Đọc
    const readingPassages = Array.from(
      new Set(stepQuestions.map((q) => q.reading_passage).filter(Boolean))
    );

    const fillBlankWritingQuestions = stepQuestions.filter(
      (q) => q.question_type !== "writing"
    );
    const essayWritingQuestions = stepQuestions.filter(
      (q) => q.question_type === "writing"
    );

    return (
      <Layout className="min-h-screen bg-gray-50">
        <Content className="container mx-auto px-4 py-6">
          <div className="max-w-7xl mx-auto">
            {/* Header + 3-Skill Progress Steps */}
            <Card className="mb-6 shadow-sm">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Tag color="blue" className="text-sm font-semibold px-3 py-0.5">
                      Trang {currentSkillIndex + 1} / {skillSteps.length}: {meta.title}
                    </Tag>
                    <Tag color="orange" icon={<LockOutlined />}>
                      Lưu ý: chuyển phần không thể quay lại
                    </Tag>
                  </div>
                  <Title level={3} className="!mb-1">
                    {selectedTestObj?.title || "Bài Test Đầu Vào"}
                  </Title>
                  <Text type="secondary">{meta.description}</Text>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center justify-end text-xl font-bold text-red-600 mb-1">
                    <ClockCircleOutlined className="mr-2" />
                    {formatTime(timeLeft)}
                  </div>
                  <Text type="secondary" className="block text-sm">
                    Đã trả lời phần này: <strong>{answeredInSkill}/{stepQuestions.length}</strong> câu
                  </Text>
                </div>
              </div>

              <Steps
                current={currentSkillIndex}
                items={skillSteps.map((sk, idx) => {
                  const m = SKILL_META[sk];
                  const isLockedPast = idx < currentSkillIndex;
                  return {
                    title: m.shortTitle,
                    description: isLockedPast ? "Đã khóa (Hoàn tất)" : idx === currentSkillIndex ? "Đang làm" : "Chưa mở",
                    icon: isLockedPast ? <LockOutlined /> : m.icon,
                  };
                })}
              />
              <Progress
                percent={Math.round(((currentSkillIndex + 1) / skillSteps.length) * 100)}
                showInfo={false}
                className="mt-4"
                strokeColor="#1890ff"
              />
            </Card>

            {/* TRANG 1: NGHE (Video YouTube bên trái, câu hỏi cuộn con lăn chuột bên phải) */}
            {activeSkill === "listening" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                <div className="lg:col-span-5">
                  <Card className="sticky top-4 shadow-sm">
                    <Title level={4} className="!mb-3 flex items-center gap-2 text-blue-700">
                      <SoundOutlined /> Video bài nghe (1 video cho đề thi)
                    </Title>
                    {youtubeId ? (
                      <div className="w-full aspect-video bg-black rounded-lg overflow-hidden">
                        <iframe
                          src={`https://www.youtube.com/embed/${youtubeId}`}
                          title="Listening Placement Test Video"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    ) : rawVideoUrl ? (
                      <video controls className="w-full rounded-lg bg-black" src={rawVideoUrl} />
                    ) : (
                      <div className="p-8 bg-gray-100 rounded-lg text-center text-gray-500">
                        Đề test này chưa gắn đường dẫn video YouTube nghe hiểu.
                      </div>
                    )}
                    <Paragraph type="secondary" className="mt-3 !mb-0 text-sm">
                      Mẹo: Bật video bên trái và dùng <strong>con lăn chuột</strong> cuộn danh sách câu hỏi bên phải để trả lời đồng thời.
                    </Paragraph>
                  </Card>
                </div>

                <div className="lg:col-span-7">
                  <Card className="shadow-sm">
                    <Title level={4} className="!mb-4">
                      Danh sách câu hỏi Nghe ({stepQuestions.length} câu)
                    </Title>
                    <div className="max-h-[70vh] overflow-y-auto pr-2 space-y-5">
                      {stepQuestions.map((q, idx) => (
                        <div id={`pt-q-${q.id}`} key={q.id} className="p-4 border border-gray-200 rounded-lg bg-white">
                          <div className="font-semibold text-base text-gray-800 mb-3">
                            Câu {idx + 1}: {q.question_text}
                          </div>
                          {renderQuestionInput(q)}
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* TRANG 2: ĐỌC (Tận dụng cấu trúc bài làm, hỗ trợ đoạn văn + cuộn con lăn chuột) */}
            {activeSkill === "reading" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                {readingPassages.length > 0 && (
                  <div className="lg:col-span-5">
                    <Card className="sticky top-4 shadow-sm">
                      <Title level={4} className="!mb-3 text-blue-700">
                        📖 Đoạn văn đọc hiểu
                      </Title>
                      <div className="max-h-[70vh] overflow-y-auto pr-2 space-y-4">
                        {readingPassages.map((passage, pIdx) => (
                          <div
                            key={pIdx}
                            className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500 text-gray-800 leading-relaxed whitespace-pre-wrap"
                          >
                            {readingPassages.length > 1 && (
                              <div className="font-bold text-blue-700 mb-2">
                                Đoạn {pIdx + 1}:
                              </div>
                            )}
                            {passage}
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                )}

                <div className={readingPassages.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}>
                  <Card className="shadow-sm">
                    <Title level={4} className="!mb-4">
                      Câu hỏi Đọc hiểu ({stepQuestions.length} câu)
                    </Title>
                    <div className="max-h-[70vh] overflow-y-auto pr-2 space-y-5">
                      {stepQuestions.map((q, idx) => (
                        <div id={`pt-q-${q.id}`} key={q.id} className="p-4 border border-gray-200 rounded-lg bg-white">
                          <div className="font-semibold text-base text-gray-800 mb-3">
                            Câu {idx + 1}: {q.question_text}
                          </div>
                          {renderQuestionInput(q)}
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* TRANG 3: VIẾT (2 khu vực: 1 - Điền vào chỗ trống, 2 - Đề thi viết tối đa 200 chữ) */}
            {activeSkill === "writing" && (
              <div className="space-y-6 mb-6">
                {fillBlankWritingQuestions.length > 0 && (
                  <Card className="shadow-sm border-t-4 border-t-blue-500">
                    <Title level={4} className="!mb-1 text-blue-700">
                      Khu vực 1: Điền vào chỗ trống ({fillBlankWritingQuestions.length} câu — Chấm tự động)
                    </Title>
                    <Text type="secondary" className="block mb-4">
                      Điền từ hoặc cụm từ chính xác vào chỗ trống để hoàn thành câu.
                    </Text>
                    <div className="space-y-4">
                      {fillBlankWritingQuestions.map((q, idx) => (
                        <div id={`pt-q-${q.id}`} key={q.id} className="p-4 border border-gray-200 rounded-lg bg-white">
                          <div className="font-semibold text-base text-gray-800 mb-3">
                            Câu {idx + 1}: {q.question_text}
                          </div>
                          {renderQuestionInput(q)}
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {essayWritingQuestions.length > 0 && (
                  <Card className="shadow-sm border-t-4 border-t-purple-500">
                    <Title level={4} className="!mb-1 text-purple-700">
                      Khu vực 2: Đề thi Viết đoạn văn giới hạn chữ
                    </Title>
                    <Text type="secondary" className="block mb-4">
                      Viết bài hoàn chỉnh bằng tiếng Anh đúng yêu cầu đề bài.
                    </Text>
                    <div className="space-y-5">
                      {essayWritingQuestions.map((q, idx) => (
                        <div id={`pt-q-${q.id}`} key={q.id} className="p-4 border border-purple-200 rounded-lg bg-purple-50/30">
                          <div className="font-semibold text-base text-gray-900 mb-3">
                            Đề bài {essayWritingQuestions.length > 1 ? idx + 1 : ""}: {q.question_text}
                          </div>
                          {renderQuestionInput(q)}
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            )}

            {/* Footer thanh điều hướng 1 chiều */}
            <Card className="shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="text-gray-500 text-sm flex items-center gap-2">
                  <LockOutlined />
                  <span>
                    {currentSkillIndex > 0
                      ? "Các phần kỹ năng trước đã bị khóa và không thể quay lại."
                      : "Hoàn thành kỹ năng Nghe trước khi chuyển sang kỹ năng Đọc."}
                  </span>
                </div>

                {!isLastSkill ? (
                  <Button
                    type="primary"
                    size="large"
                    icon={<ArrowRightOutlined />}
                    onClick={handleRequestNextSkill}
                  >
                    Chuyển sang {SKILL_META[skillSteps[currentSkillIndex + 1]].shortTitle}
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => handleSubmitTest(false)}
                    loading={testLoading}
                    icon={<CheckCircleOutlined />}
                    className="bg-green-600 hover:bg-green-700 px-8"
                  >
                    Nộp bài Test đầu vào
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </Content>

        {/* Modal xác nhận chuyển trang không quay lại */}
        <Modal
          title={
            <span className="flex items-center gap-2 text-orange-600">
              <ExclamationCircleOutlined /> Xác nhận chuyển sang kỹ năng tiếp theo
            </span>
          }
          open={showNextSkillModal}
          onOk={handleConfirmNextSkill}
          onCancel={() => setShowNextSkillModal(false)}
          okText="Xác nhận chuyển đi"
          cancelText="Ở lại làm tiếp"
          okButtonProps={{ danger: true }}
        >
          <Paragraph className="text-base">
            Sau khi chuyển sang trang kỹ năng{" "}
            <strong>
              {!isLastSkill ? SKILL_META[skillSteps[currentSkillIndex + 1]].title : ""}
            </strong>
            , bạn sẽ <strong>KHÔNG thể quay lại</strong> trang {meta.title} để xem lại hoặc sửa đáp án.
          </Paragraph>
          {unansweredInSkill > 0 && (
            <Paragraph className="text-red-600 font-medium">
              ⚠️ Lưu ý: Hiện còn {unansweredInSkill} câu hỏi chưa trả lời trong phần {meta.title}.
            </Paragraph>
          )}
          <Paragraph className="!mb-0">Bạn có chắc chắn muốn tiếp tục chuyển trang không?</Paragraph>
        </Modal>

        {/* Modal cảnh báo còn câu chưa làm khi nộp bài */}
        <Modal
          title={<span className="text-red-500">CẢNH BÁO</span>}
          open={showUnansweredModal}
          onOk={() => setShowUnansweredModal(false)}
          onCancel={() => setShowUnansweredModal(false)}
          okText="Tiếp tục làm bài"
          cancelButtonProps={{ style: { display: "none" } }}
        >
          <Paragraph>{unansweredMessage}</Paragraph>
        </Modal>

        <NotificationModalComponent />
      </Layout>
    );
  }

  // Màn hình chọn bài test ban đầu
  return (
    <Layout className="min-h-screen bg-gray-50">
      <Content className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="text-center">
            <Title level={2} className="mb-4">
              Bài Test Đầu Vào (3 Kỹ Năng: Nghe – Đọc – Viết)
            </Title>
            <Paragraph className="text-lg mb-6">
              Bài kiểm tra giúp đánh giá trình độ tiếng Anh hiện tại của bạn theo chuẩn CEFR (A1, A2, B1, B2)
              qua 3 trang kỹ năng nối tiếp: <strong>Nghe (Video) → Đọc → Viết (Điền từ & Viết đoạn văn giới hạn chữ)</strong>.
            </Paragraph>

            <div className="mb-6">
              <Title level={4}>Cấu trúc bài kiểm tra:</Title>
              <Row gutter={[16, 16]} className="mt-4">
                <Col xs={24} sm={8}>
                  <Card size="small" className="text-center">
                    <SoundOutlined className="text-2xl text-blue-600 mb-2" />
                    <div className="font-semibold">1. Nghe (Listening)</div>
                    <div className="text-gray-600 text-sm">Video YouTube & câu hỏi bên cạnh</div>
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card size="small" className="text-center">
                    <ReadOutlined className="text-2xl text-green-600 mb-2" />
                    <div className="font-semibold">2. Đọc (Reading)</div>
                    <div className="text-gray-600 text-sm">Đoạn văn & trắc nghiệm đọc hiểu</div>
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card size="small" className="text-center">
                    <EditOutlined className="text-2xl text-purple-600 mb-2" />
                    <div className="font-semibold">3. Viết (Writing)</div>
                    <div className="text-gray-600 text-sm">Điền từ & Viết đoạn văn giới hạn chữ</div>
                  </Card>
                </Col>
              </Row>
            </div>

            {placementTests.length > 0 && (
              <div className="mb-6 text-left max-w-2xl mx-auto">
                <Title level={4} className="text-center">Chọn đề test đầu vào:</Title>
                <Radio.Group
                  value={selectedTestId}
                  onChange={(e) => setSelectedTestId(e.target.value)}
                  className="w-full"
                >
                  <Space direction="vertical" className="w-full">
                    {placementTests.map((test) => (
                      <Card key={test.id} size="small" className="w-full">
                        <Radio value={test.id} className="w-full">
                          <div>
                            <div className="font-semibold text-base">{test.title}</div>
                            <div className="text-gray-500 text-sm">
                              Thời gian: {test.time_limit || 30} phút • Số câu: {test.total_questions || 0}
                            </div>
                          </div>
                        </Radio>
                      </Card>
                    ))}
                  </Space>
                </Radio.Group>
              </div>
            )}

            <Button
              type="primary"
              size="large"
              onClick={startTest}
              loading={testLoading}
              disabled={!selectedTestId}
              className="px-8"
            >
              Bắt đầu làm bài test
            </Button>
          </Card>
        </div>
      </Content>
      <NotificationModalComponent />
    </Layout>
  );
};

export default PlacementTestPage;
