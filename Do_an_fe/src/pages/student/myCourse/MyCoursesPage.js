import React, { useEffect, useState } from "react";
import { 
  Layout, 
  Row, 
  Col, 
  Card, 
  Typography, 
  Tag, 
  Button, 
  Spin, 
  Empty, 
  Statistic,
  Divider,
} from "antd";
import useNotificationModal from "../../../hooks/useNotificationModal";
import { 
  BookOutlined, 
  TrophyOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getMyCourses } from "../../../api/enrollment";
import { formatTextWithLineBreaks } from "../../../utils/textUtils";
import { getLevelDisplayName } from "../../../utils/levelUtils";

const { Content } = Layout;
const { Title, Paragraph } = Typography;

const MyCoursesPage = () => {
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();
  const {  error, info, NotificationModalComponent } = useNotificationModal();
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchMyCourses = async () => {
    setLoading(true);
    try {
      const data = await getMyCourses();
      setCourses(data?.data || []);
    } catch (error) {
      error(error?.message || "Không tải được khoá học của tôi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Kiểm tra level của user trước khi load dữ liệu
    if (!user?.level) {
      info("Bạn cần làm bài test đầu vào để xác định trình độ trước khi xem khóa học của tôi!");
      navigate('/placement-test');
      return;
    }
    fetchMyCourses();
  }, []);

  // Calculate overall statistics
  const overallStats = courses.reduce((acc, course) => {
    acc.totalCourses += 1;
    acc.totalLessons += course.total_lessons || 0;
    acc.completedCourses += course.progress_percent === "100.00" ? 1 : 0;
    acc.averageProgress += course.progress_percent || 0;
    return acc;
  }, {
    totalCourses: 0,
    totalLessons: 0,
    completedCourses: 0,
    averageProgress: 0
  });
  console.log(overallStats);

  // const averageProgress = overallStats.totalCourses > 0 
  //   ? Math.round(overallStats.averageProgress / overallStats.totalCourses)
  //   : 0;

  return (
    <Layout className="bg-gray-50 min-h-screen">
      <Content>
        {/* Page Header */}
        <div className="page-header">
          <div className="container mx-auto px-4">
            <h1>Khóa học của tôi</h1>
            <p>Quản lý và theo dõi tiến độ các khóa học bạn đã đăng ký</p>
          </div>
        </div>

        <div className="container mx-auto px-4 !pb-32">
          {loading ? (
            <div className="flex justify-center py-20">
              <Spin size="large" />
            </div>
          ) : courses.length === 0 ? (
            <Card className="card-modern text-center py-12">
              <Empty
                description="Bạn chưa đăng ký khóa học nào"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button 
                  type="primary" 
                  className="btn-primary"
                  onClick={() => navigate('/courses')}
                >
                  Khám phá khóa học
                </Button>
              </Empty>
            </Card>
          ) : (
            <>
              {/* Overall Statistics */}
              <Row gutter={[24, 24]} className="mb-8">
                <Col xs={24} sm={8}>
                  <Card className="card-modern text-center">
                    <Statistic
                      title="Tổng khóa học"
                      value={overallStats.totalCourses}
                      prefix={<BookOutlined />}
                      valueStyle={{ color: '#3b82f6' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card className="card-modern text-center">
                    <Statistic
                      title="Đã hoàn thành"
                      value={overallStats.completedCourses}
                      prefix={<TrophyOutlined />}
                      valueStyle={{ color: '#10b981' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card className="card-modern text-center">
                    <Statistic
                      title="Tổng bài học"
                      value={overallStats.totalLessons}
                      prefix={<CheckCircleOutlined />}
                      valueStyle={{ color: '#f59e0b' }}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Courses Grid */}
              <Row gutter={[24, 24]}>
                {courses.map((course) => (
                  <Col xs={24} sm={12} lg={8} key={course.id} className="flex">
                    <Card
                      className="card-modern h-full group cursor-pointer flex flex-col w-full"
                      cover={
                        <div className="relative overflow-hidden">
                          <img
                            alt={course.title}
                            src={course.image || "/course.jpg"}
                            className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                          <div className="absolute top-4 left-4">
                            <Tag color="blue" className="font-semibold">
                              {getLevelDisplayName(course.level) || "Người mới bắt đầu"}
                            </Tag>
                          </div>
                          {course.progress_percent === "100.00" && (
                            <div className="absolute top-4 right-4">
                              <Tag color="green" icon={<TrophyOutlined />}>
                                Hoàn thành
                              </Tag>
                            </div>
                          )}
                        </div>
                      }
                      bodyStyle={{ padding: "24px", display: "flex", flexDirection: "column", height: "100%" }}
                    >
                      <div className="flex-1 flex flex-col">
                        <Title level={4} className="mb-3 text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                          {course.title}
                        </Title>
                        
                        <Paragraph className="text-gray-600 mb-4 line-clamp-2 leading-relaxed flex-1">
                          {formatTextWithLineBreaks(course.description)}
                        </Paragraph>
                        
                        <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                          <div className="flex items-center">
                            <BookOutlined className="mr-2" />
                            <span>{course.total_lessons || 0} bài học</span>
                          </div>
                        </div>

                        {/* <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <Text className="text-sm font-medium">Tiến độ</Text>
                            <Text className="text-sm text-gray-600">
                              {course.progress_percent || 0}%
                            </Text>
                          </div>
                          <Progress 
                            percent={Number(course.progress_percent || 0)} 
                            strokeColor={{
                              '0%': '#3b82f6',
                              '100%': '#1d4ed8',
                            }}
                            showInfo={false}
                          />
                        </div> */}
                      </div>

                      <Divider className="my-4" />

                      <div className="flex gap-2 mt-auto">
                        <Button 
                          type="primary" 
                          className="btn-primary flex-1"
                          onClick={() => navigate(`/courses/${course.id}/lesson`)}
                        >
                          {course.progress_percent === "100.00" ? 'Xem lại' : 'Tiếp tục học'}
                        </Button>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </div>
      </Content>
      <NotificationModalComponent />
    </Layout>
  );
};

export default MyCoursesPage;
