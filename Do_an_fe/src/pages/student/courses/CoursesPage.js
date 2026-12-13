import React, { useState, useEffect } from "react";
import {
  Layout,
  Typography,
  Row,
  Col,
  Card,
  Button,
  Spin,
  Input,
  Tag,
} from "antd";
import useNotificationModal from "../../../hooks/useNotificationModal";
import { BookOutlined, ClockCircleOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getAllCourse } from "../../../api/course";
import { checkEnrollmentStatus, getEnrollmentCountByCourse } from "../../../api/enrollment";
import { formatTextWithLineBreaks } from "../../../utils/textUtils";
import { canAccessCourse, getLevelDisplayName, getLevelAccessDescription } from "../../../utils/levelUtils";

const { Content } = Layout;
const { Title, Paragraph } = Typography;

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const {  error, info, NotificationModalComponent } = useNotificationModal();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleViewDetail = async (courseId, courseLevel) => {
    try {
      // Nếu chưa đăng nhập, cho phép xem chi tiết khóa học
      if (!user?.id) {
        navigate(`/courses/${courseId}`, { state: { from: 'courses' } });
        return;
      }

      // Nếu đã đăng nhập, kiểm tra level và enrollment
      if (!user.level) {
        // User chưa có level, chuyển đến trang placement test
        info("Bạn cần làm bài test đầu vào để xác định trình độ trước khi xem khóa học!");
        setTimeout(() => {
          navigate('/placement-test');
        }, 3500);
        return;
      }

      // Kiểm tra level access
      if (!canAccessCourse(user.level, courseLevel)) {
        const userLevelName = getLevelDisplayName(user.level);
        const courseLevelName = getLevelDisplayName(courseLevel);
        const accessDescription = getLevelAccessDescription(user.level);
        
        info(`Bạn không thể truy cập khóa học này! Trình độ hiện tại: ${userLevelName}. Khóa học yêu cầu: ${courseLevelName}. ${accessDescription}.`);
        return;
      }
      
      const res = await checkEnrollmentStatus(user.id, courseId);
      if (res.enrolled) {
        // Đã đăng ký → chuyển thẳng sang LessonPage
        navigate(`/courses/${courseId}/lesson`);
      } else {
        // Chưa đăng ký → vào CourseDetailPage
        navigate(`/courses/${courseId}`, { state: { from: 'courses' } });
      }
    } catch (error) {
      console.error(error);
      error("Không thể kiểm tra trạng thái khóa học!");
    }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const body = {
        page: 1,
        limit: 1000,
        ...(searchTerm && { title: searchTerm }),
      };

      const res = await getAllCourse(body);

      // Lấy số lượng học viên đăng ký cho mỗi khóa học
      const coursesWithEnrollmentCount = await Promise.all(
        (res.data || []).map(async (course) => {
          let enrollmentCount = 0;
          try {
            const response = await getEnrollmentCountByCourse(course.id);
            enrollmentCount = response.data?.count || 0;
          } catch (error) {
            console.error(`Lỗi khi lấy số lượng học viên cho khóa học ${course.id}:`, error);
          }
          return {
            ...course,
            enrollment_count: enrollmentCount
          };
        })
      );
      
      // Sắp xếp khóa học theo level và order_number
      const sortedCourses = coursesWithEnrollmentCount.sort((a, b) => {
        const levelOrder = {
          'a1': 1,
          'a2': 2,
          'b1': 3,
          'b2': 4
        };
        
        const levelA = levelOrder[(a.level || '').toLowerCase()] || 999;
        const levelB = levelOrder[(b.level || '').toLowerCase()] || 999;
        
        // Nếu cùng level, sắp xếp theo order_number
        if (levelA === levelB) {
          return (a.order_number || 0) - (b.order_number || 0);
        }
        
        return levelA - levelB;
      });
      
      setCourses(sortedCourses);
    } catch (err) {
      error("Không tải được khóa học");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [searchTerm]);

  return (
    <Layout className="bg-gray-50 min-h-screen">
      <Content>
        {/* Page Header */}
        <div className="page-header">
          <div className="container mx-auto px-4">
            <h1>Khóa học tiếng Anh</h1>
            <p>Khám phá các khóa học được thiết kế để giúp bạn thành thạo tiếng Anh</p>
          </div>
        </div>

        {/* Courses Section */}
        <section className="pb-32">
          <div className="container mx-auto px-4">
            {/* Search and Filter */}
            <div className="mb-8">
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} md={12}>
                  <Input.Search
                    placeholder="Tìm kiếm khóa học..."
                    size="large"
                    className="w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onSearch={(value) => setSearchTerm(value)}
                  />
                </Col>
              </Row>
            </div>

            {/* Courses Grid */}
            {loading ? (
              <div className="flex justify-center py-20">
                <Spin size="large" />
              </div>
            ) : (
              <div className="space-y-12">
                {/* Group courses by level */}
                {(() => {
                  const coursesByLevel = courses.reduce((acc, course) => {
                    const level = course.level;
                    if (!acc[level]) {
                      acc[level] = [];
                    }
                    acc[level].push(course);
                    return acc;
                  }, {});

                  const levelOrder = ['a1', 'a2', 'b1', 'b2'];
                  const levelNames = {
                    'a1': 'A1 (Sơ cấp)',
                    'a2': 'A2 (Sơ trung cấp)',
                    'b1': 'B1 (Trung cấp)',
                    'b2': 'B2 (Trung cao cấp)'
                  };

                  return levelOrder.map(level => {
                    const levelCourses = coursesByLevel[level] || [];
                    if (levelCourses.length === 0) return null;

                    return (
                      <div key={level} className="mb-12">
                        <div className="flex items-center mb-6">
                          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold text-lg">
                            {levelNames[level]}
                          </div>
                          <div className="ml-4 text-gray-600">
                            {levelCourses.length} khóa học
                          </div>
                        </div>
                        <Row gutter={[24, 24]}>
                          {levelCourses.map((course) => (
                            <Col xs={24} sm={12} lg={8} key={course.id} className="flex">
                              <Card
                                className="card-modern overflow-hidden h-full group cursor-pointer flex flex-col w-full"
                                cover={
                                  <div className="relative overflow-hidden">
                                    <img
                                      alt={course.title}
                                      src={course.image || "/course.jpg"}
                                      className="h-56 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                                      {/* <div className="bg-white/90 backdrop-blur-sm rounded-full w-8 h-8 flex items-center justify-center font-bold text-blue-600 text-sm">
                                        {course.order_number || 1}
                                      </div> */}
                                    </div>
                                  </div>
                                }
                                bodyStyle={{ padding: "24px", display: "flex", flexDirection: "column", height: "100%" }}
                                onClick={() => handleViewDetail(course.id, course.level)}
                              >
                                <div className="flex-1 flex flex-col">
                                  <Title level={4} className="mb-3 text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                                    {course.title}
                                  </Title>
                                  <Paragraph className="text-gray-600 mb-4 line-clamp-2 leading-relaxed flex-1">
                                    {formatTextWithLineBreaks(course.description)}
                                  </Paragraph>
                                  <div className="flex justify-between items-center mb-4 text-sm text-gray-500">
                                    <div className="flex items-center">
                                      <BookOutlined className="mr-2" />
                                      <span>{course.total_lessons || 0} bài học</span>
                                    </div>
                                    <div className="flex items-center">
                                      <UserOutlined className="mr-2" />
                                      <span>{course.enrollment_count || 0} học viên</span>
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  type="primary"
                                  className="btn-primary w-full mt-auto"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewDetail(course.id, course.level);
                                  }}
                                >
                                  Xem chi tiết
                                </Button>
                              </Card>
                            </Col>
                          ))}
                        </Row>
                      </div>
                    );
                  });
                })()}
              </div>
            )}

          </div>
        </section>
      </Content>
      <NotificationModalComponent />
    </Layout>
  );
};

export default CoursesPage;
