import React, { useEffect, useState } from "react";
import { 
  Card, 
  Typography, 
  Row, 
  Col, 
  Tag, 
  Layout, 
  Spin, 
  Avatar, 
  Input,
  Button,
  Space,
  Statistic,
  Divider,
  Tabs,
  Progress,
  Empty
} from "antd";
import useNotificationModal from "../../../hooks/useNotificationModal";
import { useNavigate } from "react-router-dom";
import { getAllVocabularySet } from "../../../api/vocabularySet";
import { 
  getFlashcardStats,
  getLearningVocabularySets,
  startLearningVocabularySet
} from "../../../api/flashcardProgress";
import { 
  CopyOutlined, 
  UserOutlined, 
  SearchOutlined,
  BookOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  StarOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  PlusOutlined
} from "@ant-design/icons";

const { Title, Text } = Typography;
const { Content } = Layout;

export default function FlashcardsPage() {
  const navigate = useNavigate();
  const { info, error, warning, success, NotificationModalComponent } = useNotificationModal();
  const [activeTab, setActiveTab] = useState("learning");
  
  // Tab "Đang học" states
  const [flashcardStats, setFlashcardStats] = useState({
    total: 0,
    learning: 0,
    learned: 0
  });
  const [learningSets, setLearningSets] = useState([]);
  const [loadingLearning, setLoadingLearning] = useState(false);
  
  // Tab "Khám phá" states
  const [topics, setTopics] = useState([]);
  const [filteredTopics, setFilteredTopics] = useState([]);
  const [loadingExplore, setLoadingExplore] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Check if user is logged in
  const isUserLoggedIn = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    return !!(user?.id && token);
  };

  // Check if user has level
  const checkUserLevel = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.level) {
      info("Bạn cần làm bài test đầu vào để xác định trình độ trước khi học từ vựng!");
      navigate('/placement-test');
      return false;
    }
    return true;
  };

  // Fetch learning data
  const fetchLearningData = async () => {
    // Kiểm tra đăng nhập trước khi gọi API
    if (!isUserLoggedIn()) {
      setLoadingLearning(false);
      return;
    }
    
    // Kiểm tra level của user
    if (!checkUserLevel()) {
      setLoadingLearning(false);
      return;
    }

    setLoadingLearning(true);
    try {
        const [statsRes, setsRes] = await Promise.all([
          getFlashcardStats(),
          getLearningVocabularySets()
        ]);

      // Kiểm tra response format và xử lý dữ liệu
      if (statsRes && statsRes.success) {
        setFlashcardStats(statsRes.data);
      }
      
      if (setsRes && setsRes.success) {
        setLearningSets(setsRes.data);
      }
    } catch (err) {
      console.error("Error fetching learning data:", err);
      
      // Phân biệt lỗi đăng nhập và lỗi dữ liệu
      if (err?.status === 401 || err?.status === 403) {
        // Lỗi đăng nhập - không hiển thị thông báo vì interceptor đã xử lý
        setFlashcardStats({ total: 0, learning: 0, learned: 0 });
        setLearningSets([]);
      } else {
        // Lỗi dữ liệu - hiển thị thông báo lỗi
        error("Lỗi khi tải dữ liệu học tập");
      }
    } finally {
      setLoadingLearning(false);
    }
  };

  // Fetch explore data
  const fetchExploreData = async () => {
    setLoadingExplore(true);
    try {
      const body = {
        page: 1,
        limit: 20,
      };
      const res = await getAllVocabularySet(body);

      setTopics(res.data.data || []);
      setFilteredTopics(res.data.data || []);
    } catch (err) {
      error("Không tải được danh sách từ vựng");
    } finally {
      setLoadingExplore(false);
    }
  };

  // Load data based on active tab
  useEffect(() => {
    if (activeTab === "learning") {
      fetchLearningData();
    } else {
      fetchExploreData();
    }
  }, [activeTab]);

  // Listen for login state changes (when user logs in/out)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'token') {
        // User login state changed, refresh learning data if on learning tab
        if (activeTab === "learning") {
          fetchLearningData();
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also check on component mount if user just logged in
    if (activeTab === "learning" && isUserLoggedIn()) {
      fetchLearningData();
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [activeTab]);

  // Refresh data when component becomes visible (e.g., returning from flashcard practice)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && activeTab === "learning") {
        fetchLearningData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeTab]);

  // Filter topics based on search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = topics.filter(topic =>
        topic.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTopics(filtered);
    } else {
      setFilteredTopics(topics);
    }
  }, [searchTerm, topics]);

  // Start learning a vocabulary set
  const handleStartLearning = async (vocabularySetId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.id) {
      warning("Bạn cần đăng nhập để bắt đầu học!");
      return;
    }

    // Kiểm tra phía client nếu bộ từ vựng đã nằm trong danh sách đang học
    const alreadyInList = learningSets.some(
      (s) => Number(s.id) === Number(vocabularySetId)
    );
    if (alreadyInList) {
      warning("Đã có bộ từ vựng trong danh sách của bạn");
      return;
    }

    try {
      const res = await startLearningVocabularySet(vocabularySetId);
      if (res?.success) {
        success("Đã bắt đầu học bộ từ vựng!");
        await fetchLearningData(); // Refresh learning data
      } else if (res?.alreadyExists || (res?.message && res.message.includes("Đã có bộ từ vựng"))) {
        warning(res?.message || "Đã có bộ từ vựng trong danh sách của bạn");
      } else {
        error(res?.message || "Lỗi khi bắt đầu học");
      }
    } catch (err) {
      console.error("Error starting learning:", err);
      const errMsg = err?.message || "Lỗi khi bắt đầu học";
      if (err?.alreadyExists || errMsg.includes("Đã có bộ từ vựng")) {
        warning(errMsg);
      } else {
        error(errMsg);
      }
    }
  };

  // Handle vocabulary set click
  const handleVocabularySetClick = (topicId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.id) {
      // Lưu URL hiện tại để quay lại sau khi đăng nhập
      localStorage.setItem("redirectAfterLogin", "/flashcards");
      navigate("/login");
      return;
    }
    navigate(`/flashcards/list/${topicId}`);
  };

  // Calculate total words and completed sets for explore tab
  const totalWords = topics.reduce((sum, topic) => sum + (topic.total_words || 0), 0);
  const completedSets = topics.filter(topic => topic.total_words > 0).length;

  // Tab items
  const tabItems = [
    {
      key: "learning",
      label: "Đang học",
      children: (
        <div>
          {/* Learning Stats */}
          {isUserLoggedIn() && (
            <Row gutter={[24, 24]} className="mb-8">
              <Col xs={24} sm={12}>
                <Card className="card-modern text-center">
                  <Statistic
                    title="Từ đã nhớ"
                    value={flashcardStats.learned}
                    prefix={<CheckCircleOutlined />}
                    valueStyle={{ color: '#10b981' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12}>
                <Card className="card-modern text-center">
                  <Statistic
                    title="Từ chưa nhớ"
                    value={flashcardStats.learning}
                    prefix={<BookOutlined />}
                    valueStyle={{ color: '#ef4444' }}
                  />
                </Card>
              </Col>
              {/* <Col xs={24} sm={8}>
                <Card className="card-modern text-center">
                  <Statistic
                    title="Tổng cộng"
                    value={flashcardStats.total}
                    prefix={<TrophyOutlined />}
                    valueStyle={{ color: '#8b5cf6' }}
                  />
                </Card>
              </Col> */}
            </Row>
          )}

          {/* Learning Sets */}
          <div className="mb-8">
            <Title level={3} className="mb-4">Bộ từ vựng đang học</Title>
            {!isUserLoggedIn() ? (
              <Card className="card-modern text-center py-12">
                <Empty
                  description="Cần đăng nhập để xem dữ liệu học tập"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button 
                    type="primary" 
                    onClick={() => {
                      localStorage.setItem("redirectAfterLogin", "/flashcards");
                      navigate("/login");
                    }}
                  >
                    Đăng nhập ngay
                  </Button>
                </Empty>
              </Card>
            ) : loadingLearning ? (
              <div className="flex justify-center py-20">
                <Spin size="large" />
              </div>
            ) : learningSets.length === 0 ? (
              <Card className="card-modern text-center py-12">
                <Empty
                  description="Chưa có bộ từ vựng nào đang học"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button type="primary" onClick={() => setActiveTab("explore")}>
                    Khám phá bộ từ vựng
                  </Button>
                </Empty>
              </Card>
            ) : (
              <Row gutter={[24, 24]} className="equal-height">
                {learningSets.map((set) => (
                  <Col xs={24} sm={12} md={8} key={set.id}>
                    <Card className="card-modern h-full flex flex-col">
                      {/* Header Section */}
                      <div className="mb-6">
                        <div className="flex items-start justify-between mb-3">
                          <Title level={4} className="mb-0 flex-1 pr-2 leading-tight">
                            {set.title}
                          </Title>
                          <Tag color="blue" className="flex-shrink-0">
                            {set.total_words} từ
                          </Tag>
                        </div>
                      </div>
                      
                      {/* Progress Section */}
                      <div className="mb-6">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-sm font-medium text-gray-700">Tiến độ học tập</span>
                          <span className="text-sm font-bold text-blue-600">{set.progress_percent}%</span>
                        </div>
                        <Progress 
                          percent={set.progress_percent} 
                          strokeColor="#3b82f6"
                          showInfo={false}
                          className="mb-0"
                        />
                      </div>

                      {/* Stats Section */}
                      <div className="mb-6">
                        <Row gutter={[20, 20]} justify="center">
                          <Col span={6}>
                            <div className="text-center p-3 bg-red-50 rounded-lg">
                              <div className="text-xl font-bold text-red-600 mb-1">{set.stats.learning}</div>
                              <div className="text-xs text-gray-600 font-medium whitespace-nowrap">Chưa nhớ</div>
                            </div>
                          </Col>
                          <Col span={6}>
                            <div className="text-center p-3 bg-green-50 rounded-lg">
                              <div className="text-xl font-bold text-green-600 mb-1">{set.stats.learned}</div>
                              <div className="text-xs text-gray-600 font-medium whitespace-nowrap">Đã nhớ</div>
                            </div>
                          </Col>
                        </Row>
                      </div>

                      {/* Button Section */}
                      <div className="mt-auto">
                        <Button 
                          type="primary" 
                          block
                          size="large"
                          className="h-12 font-medium"
                          onClick={() => navigate(`/flashcards/list/${set.id}`)}
                        >
                          Tiếp tục học
                        </Button>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </div>

        </div>
      )
    },
    {
      key: "explore",
      label: "Khám phá",
      children: (
        <div>
          {/* Explore Stats */}
          <Row gutter={[24, 24]} className="mb-8">
            <Col xs={24} sm={12}>
              <Card className="card-modern text-center">
                <Statistic
                  title="Tổng số từ vựng"
                  value={totalWords}
                  prefix={<BookOutlined />}
                  valueStyle={{ color: '#3b82f6' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12}>
              <Card className="card-modern text-center">
                <Statistic
                  title="Bộ từ vựng"
                  value={topics.length}
                  prefix={<CopyOutlined />}
                  valueStyle={{ color: '#10b981' }}
                />
              </Card>
            </Col>
            {/* <Col xs={24} sm={8}>
              <Card className="card-modern text-center">
                <Statistic
                  title="Đã hoàn thành"
                  value={completedSets}
                  prefix={<TrophyOutlined />}
                  valueStyle={{ color: '#f59e0b' }}
                />
              </Card>
            </Col> */}
          </Row>

          {/* Search Section */}
          <Card className="card-modern mb-8">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1">
                <Input.Search
                  placeholder="Tìm kiếm bộ từ vựng..."
                  size="large"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  prefix={<SearchOutlined />}
                />
              </div>
            </div>
          </Card>

          {/* Topics Grid */}
          {loadingExplore ? (
            <div className="flex justify-center py-20">
              <Spin size="large" />
            </div>
          ) : filteredTopics.length === 0 ? (
            <Card className="card-modern text-center py-12">
              <Empty
                description={searchTerm ? "Không tìm thấy bộ từ vựng nào" : "Chưa có bộ từ vựng nào"}
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </Card>
          ) : (
            <Row gutter={[24, 24]}>
              {filteredTopics.map((topic) => (
                <Col xs={24} sm={12} md={8} lg={6} key={topic.id}>
                  <Card
                    className="card-modern h-full group cursor-pointer"
                    onClick={() => handleVocabularySetClick(topic.id)}
                    cover={
                      <div className="relative h-32 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <div className="text-white text-center">
                          <BookOutlined className="text-4xl mb-2" />
                          <div className="text-sm font-medium">
                            {topic.total_words || 0} từ
                          </div>
                        </div>
                        {topic.is_completed && (
                          <div className="absolute top-2 right-2">
                            <TrophyOutlined className="text-yellow-400 text-xl" />
                          </div>
                        )}
                      </div>
                    }
                    bodyStyle={{ padding: "20px" }}
                  >
                    <Title level={4} className="mb-3 text-gray-900 group-hover:text-blue-600 transition-colors">
                      {topic.title}
                    </Title>
                    
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <CopyOutlined className="mr-1" />
                        <span>{topic.total_words || 0} từ vựng</span>
                      </div>
                      <div className="flex items-center">
                        <ClockCircleOutlined className="mr-1" />
                        <span>~{Math.ceil((topic.total_words || 0) / 10)} phút</span>
                      </div>
                    </div>

                    <Divider className="my-4" />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Avatar 
                          size={24} 
                          icon={<UserOutlined />}
                          className="bg-blue-500"
                        />
                        <Text className="ml-2 text-sm text-gray-600">DLingua</Text>
                      </div>
                      <Button 
                        type="primary" 
                        size="small"
                        className="btn-primary"
                        icon={<PlusOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartLearning(topic.id);
                        }}
                      >
                        Bắt đầu học
                      </Button>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
      )
    }
  ];

  return (
    <Layout className="bg-gray-50 min-h-screen pb-32">
      <Content>
        {/* Page Header */}
        <div className="page-header">
          <div className="container mx-auto px-4">
            <h1>Học từ vựng với Flashcards</h1>
            <p>Mở rộng vốn từ vựng tiếng Anh với các bộ flashcards được thiết kế chuyên nghiệp</p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
            size="large"
            className="flashcard-tabs"
          />
        </div>
      </Content>
      <NotificationModalComponent />
    </Layout>
  );
}
