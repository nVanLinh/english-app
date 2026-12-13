import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Layout,
  Card,
  Button,
  Spin,
} from "antd";
import {
  BookOutlined,
  VideoCameraOutlined,
  PlayCircleFilled,
  UserOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import { getCourseById } from "../../../api/course";
import { getLessonByCourseId } from "../../../api/lesson";
import { createEnrollment, getEnrollmentCountByCourse, checkEnrollmentStatus } from "../../../api/enrollment";
import { formatTextWithLineBreaks } from "../../../utils/textUtils";
import { canAccessCourse, getLevelDisplayName, getLevelAccessDescription } from "../../../utils/levelUtils";
import "./CourseDetailPage.css";
import useNotificationModal from "../../../hooks/useNotificationModal";

const { Content } = Layout;


const CourseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // State
  const messageApi = useNotificationModal();
  const [courseData, setCourseData] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollmentCount, setEnrollmentCount] = useState(0);

  // Lấy user từ localStorage, xử lý trường hợp null
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  const handleEnroll = async () => {
    try {
      if (!user?.id) {
        // Lưu URL hiện tại để quay lại sau khi đăng nhập
        localStorage.setItem("redirectAfterLogin", `/courses/${id}`);
        navigate("/login");
        return;
      }

      // Kiểm tra level của user từ localStorage
      if (!user.level) {
        // User chưa có level, chuyển đến trang placement test
        messageApi.info("Bạn cần làm bài test đầu vào để xác định trình độ trước khi đăng ký khóa học!");
        navigate('/placement-test');
        return;
      }

      const payload = {
        user_id: user.id,
        course_id: courseData.id,
      };

      await createEnrollment(payload);

      messageApi.success("Đăng ký khóa học thành công!");

      // Chờ 2 giây để người dùng đọc thông báo trước khi chuyển hướng
      setTimeout(() => {
        navigate(`/courses/${courseData.id}/lesson`);
      }, 2000);
    } catch (error) {
      if (error.response?.status === 409) {
        messageApi.warning("Bạn đã đăng ký khóa học này rồi!");
      } else {
        messageApi.error("Có lỗi xảy ra khi đăng ký!");
      }
      console.error(error);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      // Lấy thông tin khóa học
      const courseRes = await getCourseById(id);
      const course = courseRes.data;
      setCourseData(course);

      // Kiểm tra level access nếu user đã đăng nhập
      if (user?.id && user?.level) {
        if (!canAccessCourse(user.level, course.level)) {
          const userLevelName = getLevelDisplayName(user.level);
          const courseLevelName = getLevelDisplayName(course.level);
          const accessDescription = getLevelAccessDescription(user.level);

          messageApi.info(`Bạn không thể truy cập khóa học này! Trình độ hiện tại: ${userLevelName}. Khóa học yêu cầu: ${courseLevelName}. ${accessDescription}.`);
          navigate('/courses');
          return;
        }

        // Nếu user đã đăng ký khóa học này trước đó thì chuyển thẳng vào trang bài học
        const enrollmentStatus = await checkEnrollmentStatus(user.id, course.id);
        if (enrollmentStatus?.enrolled) {
          navigate(`/courses/${course.id}/lesson`);
          return;
        }
      }

      // Lấy danh sách bài học
      const lessonsRes = await getLessonByCourseId(id);
      setLessons(lessonsRes.data);

      // Lấy số lượng học viên đăng ký
      try {
        const enrollmentRes = await getEnrollmentCountByCourse(id);
        setEnrollmentCount(enrollmentRes.data?.count || 0);
      } catch (error) {
        console.error("Error fetching enrollment count:", error);
        setEnrollmentCount(0);
      }
    } catch (error) {
      console.error(error);
      messageApi.error("Không thể tải dữ liệu khóa học!");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Spin size="large" />
      </div>
    );
  }

  if (!courseData) {
    return <div className="text-center text-gray-500">Không tìm thấy khóa học</div>;
  }


  return (
    <Layout className="course-detail-layout bg-white">
      <Content className="course-detail-content">
        <div className="course-header pt-10 pb-36">
          <div className="container mx-auto flex flex-col lg:flex-row gap-20">
            {/* Left: Info & Course Content */}
            <div className="flex-1">
              <Button
                type="default"
                icon={<ArrowLeftOutlined />}
                onClick={() => {
                  // Kiểm tra state từ location để biết người dùng đến từ đâu
                  const from = location.state?.from;
                  if (from === 'home') {
                    navigate("/");
                  } else {
                    navigate("/courses");
                  }
                }}
                className="mb-4 border-gray-300 text-gray-600 hover:text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              >
                Quay lại
              </Button>
              <div className="!text-[32px] font-bold mb-3">
                {courseData.title}
              </div>
              <div className="text-sm text-gray-700 mb-6 leading-relaxed">
                {formatTextWithLineBreaks(courseData.description)}
              </div>

              {/* Course Content Section */}
              <div className="course-content-section bg-white mt-8">
                <div className="!text-[20px] mb-2 font-bold">
                  Nội dung khóa học
                </div>

                <div className="bg-white">
                  {lessons.length > 0 ? (
                    lessons.map((item, i) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-3 px-4 border-b last:border-b-0 hover:bg-gray-50 transition-all"
                      >
                        <span className="flex items-center gap-2 text-base text-gray-700">
                          <PlayCircleFilled className="text-orange-400" />
                          {i + 1}. {item.title}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 text-sm italic px-4 py-3">
                      Chưa có bài học nào
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Card */}
            <div className="w-full lg:w-[340px] flex-shrink-0">
              <Card className="rounded-xl shadow-lg p-0 overflow-hidden border-0">
                <div className="relative w-full h-[180px] bg-gray-100 flex items-center justify-center">
                  <img
                    src={courseData.thumbnail_url || "/course.jpg"}
                    alt={courseData.title}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div className="px-6 py-4 text-center">
                  <div
                    className="text-orange-400 font-normal text-3xl mb-0"
                    style={{ marginBottom: 0 }}
                  >
                    {courseData.is_free || Number(courseData.price) === 0
                      ? "Miễn phí"
                      : `${Number(courseData.price).toLocaleString()}đ`}
                  </div>
                  <Button
                    type="primary"
                    size="large"
                    block
                    className="mt-3 mb-2 rounded-full font-semibold"
                    onClick={handleEnroll}
                  >
                    ĐĂNG KÝ HỌC
                  </Button>
                  <div className="flex flex-col gap-2 items-start mt-4 text-gray-700 text-sm ml-7">
                    <div>
                      <span className="mr-2">
                        <VideoCameraOutlined />
                      </span>
                      Trình độ: <b>{getLevelDisplayName(courseData.level)}</b>
                    </div>
                    <div>
                      <BookOutlined className="mr-2" />
                      Tổng số <b>{courseData.total_lessons}</b> bài học
                    </div>
                    <div>
                      <UserOutlined className="mr-2" />
                      <b>{enrollmentCount}</b> học viên đã đăng ký
                    </div>
                    <div>
                      <PlayCircleFilled className="mr-2" />
                      Học mọi lúc mọi nơi
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </Content>
      <messageApi.NotificationModalComponent />
    </Layout>
  );
};

export default CourseDetailPage;
