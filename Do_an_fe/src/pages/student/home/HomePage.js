import React, { useEffect, useState } from "react";
import {
  Layout,
  Button,
  Typography,
  Input,
  Card,
  Avatar,
  Row,
  Col,
  Divider,
  Space,
  Tag,
  Carousel,
} from "antd";
import useNotificationModal from "../../../hooks/useNotificationModal";
import {
  UserOutlined,
  StarFilled,
  ClockCircleOutlined,
  RightOutlined,
  TeamOutlined,
  BookOutlined,
  TrophyOutlined,
  BulbOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getLatestCourses } from "../../../api/course";
import { checkEnrollmentStatus, getEnrollmentCountByCourse } from "../../../api/enrollment";
import { canAccessCourse, getLevelDisplayName, getLevelAccessDescription } from "../../../utils/levelUtils";
import "./HomePage.css";

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const HomePage = () => {
  const navigate = useNavigate();

  // State
  const [latestCourses, setLatestCourses] = useState([]);
  const messageApi = useNotificationModal();
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchCourses = async () => {
    try {
      const res = await getLatestCourses();
      // Lấy số lượng học viên đăng ký cho mỗi khóa học (chỉ khi đã đăng nhập)
      const coursesWithEnrollmentCount = await Promise.all(
        (res.data || []).map(async (course) => {
          let enrollmentCount = 0;
          // Chỉ lấy số lượng học viên nếu user đã đăng nhập
          if (user?.id) {
            try {
              const response = await getEnrollmentCountByCourse(course.id);
              enrollmentCount = response.data?.count || 0;
            } catch (error) {
              console.error(`Lỗi khi lấy số lượng học viên cho khóa học ${course.id}:`, error);
            }
          }
          return {
            ...course,
            enrollment_count: enrollmentCount
          };
        })
      );

      setLatestCourses(coursesWithEnrollmentCount);
    } catch (error) {
      console.error("Lấy khóa học mới nhất thất bại", error);
      // Chỉ hiển thị lỗi nếu user đã đăng nhập
      if (user?.id) {
        messageApi.error("Lấy khóa học mới nhất thất bại");
      }
    }
  };

  const handleViewDetail = async (courseId, courseLevel) => {
    try {
      // Nếu chưa đăng nhập, cho phép xem chi tiết khóa học
      if (!user?.id) {
        navigate(`/courses/${courseId}`, { state: { from: 'home' } });
        return;
      }

      // Nếu đã đăng nhập, kiểm tra level và enrollment
      // Kiểm tra level của user từ localStorage
      if (!user.level) {
        // User chưa có level, chuyển đến trang placement test
        messageApi.info("Bạn cần làm bài test đầu vào để xác định trình độ trước khi xem khóa học!");
        setTimeout(() => {
          navigate('/placement-test');
        }, 3000);
        return;
      }

      // Kiểm tra level access
      if (!canAccessCourse(user.level, courseLevel)) {
        const userLevelName = getLevelDisplayName(user.level);
        const courseLevelName = getLevelDisplayName(courseLevel);
        const accessDescription = getLevelAccessDescription(user.level);

        messageApi.info(`Bạn không thể truy cập khóa học này! Trình độ hiện tại: ${userLevelName}. Khóa học yêu cầu: ${courseLevelName}. ${accessDescription}.`);
        return;
      }

      const res = await checkEnrollmentStatus(user.id, courseId);
      if (res.enrolled) {
        // Đã đăng ký → chuyển thẳng sang LessonPage
        navigate(`/courses/${courseId}/lesson`);
      } else {
        // Chưa đăng ký → vào CourseDetailPage
        navigate(`/courses/${courseId}`, { state: { from: 'home' } });
      }
    } catch (error) {
      console.error(error);
      messageApi.error("Không thể kiểm tra trạng thái khóa học!");
    }
  };

  const handleStartLearning = () => {
    if (!user?.id) {
      // Lưu URL placement test để quay lại sau khi đăng nhập
      localStorage.setItem("redirectAfterLogin", "/placement-test");
      navigate("/login");
      return;
    }
    // Đã đăng nhập, chuyển đến trang placement test
    navigate("/placement-test");
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Content>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative container mx-auto px-4 py-20">
            <Row gutter={[48, 48]} align="middle">
              <Col xs={24} md={12}>
                <div className="text-white">
                  <Title
                    level={1}
                    className="text-5xl md:text-6xl font-bold leading-tight mb-6 !text-white"
                  >
                    Cải thiện kỹ năng tiếng Anh của bạn
                  </Title>
                  <Paragraph className="text-xl text-blue-100 mb-8 leading-relaxed">
                    Tham gia vào nền tảng của chúng tôi để cải thiện kỹ năng
                    tiếng Anh với các bài học tương tác, hỗ trợ cộng đồng và
                    con đường học tập cá nhân được thiết kế bởi các chuyên gia.
                  </Paragraph>
                  <Space size="large" className="mb-8">
                    <Button
                      type="primary"
                      size="large"
                      className="h-14 px-8 text-lg font-semibold bg-white text-blue-600 border-white hover:bg-blue-50 hover:border-blue-50"
                      onClick={() => navigate("/courses")}
                    >
                      Bắt đầu học ngay
                    </Button>
                    <Button
                      size="large"
                      className="h-14 px-8 text-lg font-semibold text-blue-600 border-white hover:bg-white"
                      onClick={() => navigate("/news")}
                    >
                      Tìm hiểu thêm
                    </Button>
                  </Space>
                </div>
              </Col>
              <Col xs={24} md={12}>
                <div className="relative">
                  <div className="absolute -top-4 -right-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
                  <div className="absolute -bottom-8 -left-4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2071&q=80"
                    alt="Học sinh học tiếng Anh"
                    className="relative w-full rounded-2xl shadow-2xl"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <Tag color="blue" className="px-4 py-2 text-sm rounded-full mb-6 font-medium">
                Tại sao chọn chúng tôi
              </Tag>
              <Title level={2} className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Lợi ích của việc học với DLingua
              </Title>
              <Paragraph className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Nền tảng của chúng tôi cung cấp các giải pháp học tập toàn diện
                được thiết kế để giúp bạn thành thạo tiếng Anh một cách hiệu quả.
              </Paragraph>
            </div>

            <Row gutter={[32, 32]}>
              <Col xs={24} md={8}>
                <Card className="card-modern text-center h-full border-0 p-8 group">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <BookOutlined className="text-3xl text-white" />
                  </div>
                  <Title level={3} className="text-2xl font-bold mb-4 text-gray-900">
                    Góc thông tin
                  </Title>
                  <Text className="text-gray-600 block mb-6 leading-relaxed">
                    Cập nhật tin tức, chia sẻ kinh nghiệm và những câu chuyện thú vị giúp bạn
                    học tiếng Anh hiệu quả hơn mỗi ngày.
                  </Text>
                  <Button
                    type="primary"
                    className="btn-primary"
                    onClick={() => navigate("/news")}
                  >
                    Xem chi tiết
                  </Button>
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card className="card-modern text-center h-full border-0 p-8 group">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <BulbOutlined className="text-3xl text-white" />
                  </div>
                  <Title level={3} className="text-2xl font-bold mb-4 text-gray-900">
                    Từ vựng đa dạng
                  </Title>
                  <Text className="text-gray-600 block mb-6 leading-relaxed">
                    Mở rộng vốn từ vựng tiếng Anh với các flashcard, bài tập ghi nhớ và ví dụ
                    thực tế, giúp bạn ghi nhớ nhanh và áp dụng hiệu quả trong giao tiếp.
                  </Text>
                  <Button
                    type="primary"
                    className="btn-primary"
                    onClick={() => navigate("/flashcards")}
                  >
                    Tìm hiểu thêm
                  </Button>
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card className="card-modern text-center h-full border-0 p-8 group">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <TrophyOutlined className="text-3xl text-white" />
                  </div>
                  <Title level={3} className="text-2xl font-bold mb-4 text-gray-900">
                    Học tập cá nhân
                  </Title>
                  <Text className="text-gray-600 block mb-6 leading-relaxed">
                    Nhận được một con đường học tập cá nhân dựa trên mức độ năng
                    lực và mục tiêu của bạn với công nghệ thích ứng.
                  </Text>
                  <Button
                    type="primary"
                    className="btn-primary"
                    onClick={() => navigate("/courses")}
                  >
                    Tìm hiểu thêm
                  </Button>
                </Card>
              </Col>
            </Row>
          </div>
        </section>

        {/* Learning Path Section */}
        <section className="py-20 bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50"></div>
          <div className="container mx-auto px-4 relative">
            <div className="text-center mb-20">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-full text-sm font-semibold mb-6">
                <TrophyOutlined />
                LỘ TRÌNH HỌC TẬP
              </div>
              <Title level={2} className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Học tiếng Anh theo cách của bạn
              </Title>
              <Paragraph className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Khám phá các bài học được cá nhân hóa, phù hợp với trình độ và mục tiêu của bạn
              </Paragraph>
            </div>

            {/* Learning Journey Timeline */}
            <div className="relative">
              <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-400 via-purple-400 to-pink-400 rounded-full"></div>

              {/* Step 1 */}
              <div className="flex items-center mb-16">
                <div className="w-1/2 pr-8 text-right">
                  <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 group">
                    <div className="flex items-center justify-end mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        1
                      </div>
                      <div className="ml-4">
                        <Tag color="green" className="text-sm font-semibold px-3 py-1">Bắt đầu</Tag>
                      </div>
                    </div>
                    <Title level={3} className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-green-600 transition-colors">
                      Đánh giá trình độ
                    </Title>
                    <Paragraph className="text-gray-600 mb-4">
                      Làm bài test đầu vào để xác định trình độ hiện tại và nhận lộ trình học phù hợp
                    </Paragraph>
                  </div>
                </div>
                <div className="w-1/2 pl-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    <BookOutlined />
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-center mb-16">
                <div className="w-1/2 pr-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    <BulbOutlined />
                  </div>
                </div>
                <div className="w-1/2 pl-8">
                  <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 group">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        2
                      </div>
                      <div className="ml-4">
                        <Tag color="blue" className="text-sm font-semibold px-3 py-1">Học tập</Tag>
                      </div>
                    </div>
                    <Title level={3} className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-blue-600 transition-colors">
                      Bài học tương tác
                    </Title>
                    <Paragraph className="text-gray-600 mb-4">
                      Học qua video, bài tập thực hành và flashcard được thiết kế theo trình độ của bạn
                    </Paragraph>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-center mb-16">
                <div className="w-1/2 pr-8 text-right">
                  <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 group">
                    <div className="flex items-center justify-end mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        3
                      </div>
                      <div className="ml-4">
                        <Tag color="purple" className="text-sm font-semibold px-3 py-1">Thực hành</Tag>
                      </div>
                    </div>
                    <Title level={3} className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-purple-600 transition-colors">
                      Luyện tập và kiểm tra
                    </Title>
                    <Paragraph className="text-gray-600 mb-4">
                      Làm bài tập nhận phản hồi tức thì để cải thiện kỹ năng
                    </Paragraph>
                  </div>
                </div>
                <div className="w-1/2 pl-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    <TrophyOutlined />
                  </div>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-center">
                <div className="w-1/2 pr-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-pink-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    <StarFilled />
                  </div>
                </div>
                <div className="w-1/2 pl-8">
                  <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 group">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        4
                      </div>
                      <div className="ml-4">
                        <Tag color="magenta" className="text-sm font-semibold px-3 py-1">Thành thạo</Tag>
                      </div>
                    </div>
                    <Title level={3} className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-pink-600 transition-colors">
                      Theo dõi tiến độ
                    </Title>
                    <Paragraph className="text-gray-600 mb-4">
                      Xem báo cáo tiến độ, nhận chứng chỉ và tiếp tục với level tiếp theo
                    </Paragraph>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-16">
              <Button
                type="primary"
                size="large"
                className="h-14 px-10 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 border-0 hover:from-blue-600 hover:to-purple-700"
                onClick={handleStartLearning}
              >
                Bắt đầu hành trình học tập
                <RightOutlined className="ml-2" />
              </Button>
            </div>
          </div>
        </section>

        {/* Popular Courses Section */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <Tag color="blue" className="px-4 py-2 text-sm rounded-full mb-6 font-medium">
                KHÓA HỌC MỚI NHẤT
              </Tag>
              <Title level={2} className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Khám phá khóa học phù hợp
              </Title>
              <Paragraph className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Khám phá các khóa học mới nhất được thiết kế để giúp bạn đạt
                được sự thành thạo và tự tin trong tiếng Anh.
              </Paragraph>
            </div>

            <Carousel
              autoplay
              dots={true}
              slidesToShow={3}
              slidesToScroll={1}
              className="course-carousel"
              responsive={[
                { breakpoint: 1024, settings: { slidesToShow: 2 } },
                { breakpoint: 768, settings: { slidesToShow: 1 } }
              ]}
            >
              {latestCourses.map((course) => (
                <div key={course.id} className="px-3 h-full">
                  <Card
                    className="card-modern overflow-hidden h-full border-0 group flex flex-col"
                    cover={
                      <div className="relative overflow-hidden">
                        <img
                          alt={course.title}
                          src={course.image || "/course.jpg"}
                          className="h-56 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                        <Tag color="blue" className="absolute top-4 left-4 font-semibold">
                          {getLevelDisplayName(course.level) || "A1 (Sơ cấp)"}
                        </Tag>
                      </div>
                    }
                    bodyStyle={{ padding: "24px", display: "flex", flexDirection: "column", height: "100%" }}
                  >
                    <div className="flex-1 flex flex-col">
                      <Title level={4} className="mb-4 leading-snug text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {course.title}
                      </Title>
                      <div className="flex justify-between mb-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <BookOutlined className="mr-2" />
                          <span>{course.total_lessons || 0} bài học</span>
                        </div>
                        {user?.id && (
                          <div className="flex items-center">
                            <UserOutlined className="mr-2" />
                            <span>{course.enrollment_count || 0} học viên</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Divider className="my-4" />
                    <Button
                      type="primary"
                      className="btn-primary w-full mt-auto"
                      onClick={() => handleViewDetail(course.id, course.level)}
                    >
                      Xem chi tiết
                    </Button>
                  </Card>
                </div>
              ))}
            </Carousel>

            <div className="text-center mt-12">
              <Button
                type="primary"
                size="large"
                className="btn-primary px-8 py-3 text-lg"
                onClick={() => navigate("/courses")}
              >
                Xem tất cả khóa học
              </Button>
            </div>
          </div>
        </section>


        {/* Testimonials Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <Tag color="blue" className="px-4 py-2 text-sm rounded-full mb-6 font-medium">
                ĐÁNH GIÁ
              </Tag>
              <Title level={2} className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Đánh giá của học sinh
              </Title>
              <Paragraph className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Nghe từ học sinh về cách DLingua đã giúp họ cải thiện kỹ năng
                tiếng Anh của họ.
              </Paragraph>
            </div>

            <Carousel autoplay className="testimonial-carousel pb-12">
              <div>
                <Row gutter={[24, 24]} className="px-4">
                  <Col xs={24} md={8}>
                    <Card className="card-modern h-full border-0 p-8">
                      <div className="flex items-center mb-6">
                        {[...Array(5)].map((_, i) => (
                          <StarFilled key={i} className="text-yellow-400 text-lg" />
                        ))}
                      </div>
                      <Paragraph className="text-lg mb-6 text-gray-700 leading-relaxed">
                        "Mình đã học tiếng Anh được 6 tháng trên DLingua. Các bài học rất dễ hiểu,
                        đặc biệt là phần ngữ pháp. Giờ mình làm bài tập ngữ pháp tốt hơn nhiều!"
                      </Paragraph>
                      <div className="flex items-center">
                        <Avatar size={60} className="bg-blue-500">
                          <UserOutlined className="text-white text-xl" />
                        </Avatar>
                        <div className="ml-4">
                          <Text strong className="block text-lg text-gray-900">
                            Minh Anh
                          </Text>
                          <Text className="text-gray-600">Học sinh</Text>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card className="card-modern h-full border-0 p-8">
                      <div className="flex items-center mb-6">
                        {[...Array(5)].map((_, i) => (
                          <StarFilled key={i} className="text-yellow-400 text-lg" />
                        ))}
                      </div>
                      <Paragraph className="text-lg mb-6 text-gray-700 leading-relaxed">
                        "Trước đây mình rất sợ làm bài tập ngữ pháp. Nhưng sau khi học trên DLingua,
                        mình đã cải thiện được ngữ pháp và từ vựng. Cảm ơn các thầy cô!"
                      </Paragraph>
                      <div className="flex items-center">
                        <Avatar size={60} className="bg-green-500">
                          <UserOutlined className="text-white text-xl" />
                        </Avatar>
                        <div className="ml-4">
                          <Text strong className="block text-lg text-gray-900">
                            Hương Lan
                          </Text>
                          <Text className="text-gray-600">Học sinh</Text>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card className="card-modern h-full border-0 p-8">
                      <div className="flex items-center mb-6">
                        {[...Array(5)].map((_, i) => (
                          <StarFilled key={i} className="text-yellow-400 text-lg" />
                        ))}
                      </div>
                      <Paragraph className="text-lg mb-6 text-gray-700 leading-relaxed">
                        "Mình thích cách học ngữ pháp trên DLingua vì có thể học mọi lúc mọi nơi.
                        Các bài tập ngữ pháp rất thú vị và không bị nhàm chán. Recommend cho mọi người!"
                      </Paragraph>
                      <div className="flex items-center">
                        <Avatar size={60} className="bg-purple-500">
                          <UserOutlined className="text-white text-xl" />
                        </Avatar>
                        <div className="ml-4">
                          <Text strong className="block text-lg text-gray-900">
                            Đức Minh
                          </Text>
                          <Text className="text-gray-600">
                            Học sinh
                          </Text>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </div>
            </Carousel>
          </div>
        </section>
      </Content>
      <messageApi.NotificationModalComponent />
    </Layout>
  );
};

export default HomePage;
