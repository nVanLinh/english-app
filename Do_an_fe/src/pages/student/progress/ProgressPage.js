import { useEffect, useState } from "react";
import {
  Typography,
  Progress,
  Card,
  Row,
  Col,
  Spin,
  message,
  Layout,
  Space,
  Statistic,
  Divider,
  Tag,
  Button,
  Empty
} from "antd";
import {
  BookOutlined,
  TrophyOutlined,
  PlayCircleOutlined,
  BarChartOutlined
} from "@ant-design/icons";
import { getProgressOverview } from "../../../api/progress";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Content } = Layout;

export default function ProgressPage() {
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const fetchProgresses = async () => {
    try {
      setLoading(true);
      const res = await getProgressOverview();
      if (res?.data) setProgressData(res.data);
    } catch (err) {
      message.error("Không thể tải tiến độ học tập");
    } finally {
      setLoading(false);
    }
  };

  // Calculate overall statistics
  // const overallStats = progressData.reduce((acc, course) => {
  //   acc.totalLessons += course.lessons?.total || 0;
  //   acc.completedLessons += course.lessons?.completed || 0;
  //   acc.totalExercises += course.exercises?.total || 0;
  //   acc.attemptedExercises += course.exercises?.attempted || 0;
  //   return acc;
  // }, {
  //   totalLessons: 0,
  //   completedLessons: 0,
  //   totalExercises: 0,
  //   attemptedExercises: 0
  // });

  // const overallProgress = overallStats.totalLessons > 0
  //   ? Math.round((overallStats.completedLessons / overallStats.totalLessons) * 100)
  //   : 0;

  useEffect(() => {
    fetchProgresses();
  }, []);

  return (
    <Layout className="bg-gray-50 min-h-screen">
      <Content>
        {/* Page Header */}
        <div className="page-header">
          <div className="container mx-auto px-4">
            <h1>Tiến độ học tập</h1>
            <p>Theo dõi quá trình học tập và thành tích của bạn</p>
          </div>
        </div>

        <div className="container mx-auto px-4 !pb-32">
          {loading ? (
            <div className="flex justify-center py-20">
              <Spin size="large" />
            </div>
          ) : progressData.length === 0 ? (
            <Card className="card-modern text-center py-12">
              <Empty
                description="Chưa có dữ liệu tiến độ học tập"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary" className="btn-primary" onClick={() => navigate('/courses')}>
                  Bắt đầu học ngay
                </Button>
              </Empty>
            </Card>
          ) : (
            <>
              {/* Course Progress Details */}
              <Card className="card-modern mb-8">
                <div className="flex items-center mb-6">
                  <BarChartOutlined className="text-2xl text-blue-500 mr-3" />
                  <Title level={3} className="mb-0">Chi tiết từng khóa học</Title>
                </div>

                <Row gutter={[24, 24]}>
                  {progressData.map((progress) => (
                    <Col xs={24} lg={12} key={progress.course_id}>
                      <Card className="h-full">
                        <div className="flex items-center justify-between mb-4">
                          <Title level={4} className="mb-0">{progress.course_title}</Title>
                          {Number(progress.percent_complete) === 100 && (
                            <Tag color="green" icon={<TrophyOutlined />}>
                              Hoàn thành
                            </Tag>
                          )}
                        </div>

                        <Progress
                          percent={Number(progress.percent_complete)}
                          status={Number(progress.percent_complete) === 100 ? "success" : "active"}
                          strokeColor={{
                            '0%': '#3b82f6',
                            '100%': '#1d4ed8',
                          }}
                          className="mb-4"
                        />

                        <Row gutter={[16, 16]}>
                          <Col span={12}>
                            <div className="text-center">
                              <Statistic
                                title="Bài học"
                                value={`${progress.lessons?.completed || 0}/${progress.lessons?.total || 0}`}
                                prefix={<BookOutlined />}
                                valueStyle={{ fontSize: '18px' }}
                              />
                            </div>
                          </Col>
                          <Col span={12}>
                            <div className="text-center">
                              <Statistic
                                title="Bài tập"
                                value={`${progress.exercises?.attempted || 0}/${progress.exercises?.total || 0}`}
                                prefix={<PlayCircleOutlined />}
                                valueStyle={{ fontSize: '18px' }}
                              />
                            </div>
                          </Col>
                        </Row>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            </>
          )}
        </div>
      </Content>
    </Layout>
  );
}
