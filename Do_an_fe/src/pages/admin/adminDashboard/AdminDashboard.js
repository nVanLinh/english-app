import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Card,
  Typography,
  Statistic,
  Button,
  Table,
  Spin,
  message,
  Modal,
  Input,
  Select,
  Tag,
  Image,
} from "antd";
import {
  UserOutlined,
  BookOutlined,
  FileTextOutlined,
  ExclamationCircleOutlined,
  TrophyOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  BarChartOutlined,
  ReloadOutlined,
  DownloadOutlined,
  CalendarOutlined,
  RiseOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import { getAllUser } from "../../../api/user";
import { getAllVocabularySet } from "../../../api/vocabularySet";
import { getAllCourse } from "../../../api/course";
import { getAllLesson } from "../../../api/lesson";
import { getAllNews } from "../../../api/news";
import {
  getPopularExercises,
  getPopularCourses,
} from "../../../api/dashboard";
import { getAllEnrollments } from "../../../api/enrollment";
import { getAllExerciseAnswer } from "../../../api/exerciseAnswer";
import { getAllPlacementTestResults } from "../../../api/placementTestResult";
import { getAllFlashcard } from "../../../api/flashcard";
import { getAllProgress } from "../../../api/progress";
import { getAllUsersForDashboard, getAllEnrollmentsForDashboard, getAllCoursesForDashboard, getAllLessonsForDashboard, getAllPlacementTestResultsForDashboard, getAllVocabularySetsForDashboard, getAllFlashcardsForDashboard, getAllNewsForDashboard } from "../../../api/dashboardDetail";
import { truncateText } from "../../../utils/textUtils";
import { getWordTypeInVietnamese } from "../../../utils/wordTypeUtils";
import { getEnrollmentCountByCourse } from "../../../api/enrollment";
import { getLevelDisplayName, getLevelTagColor, getLevelHexColor } from "../../../utils/levelUtils";

const { Title, Text } = Typography;


export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalLessons: 0,
    totalTopics: 0,
    totalNews: 0,
    totalEnrollments: 0,
    totalExerciseAnswers: 0,
    totalPlacementTests: 0,
    totalVocabulary: 0,
    newUsersToday: 0,
    newEnrollmentsToday: 0,
  });
  const [popularExercises, setPopularExercises] = useState([]);
  const [popularCourses, setPopularCourses] = useState([]);
  const [userLevelDistribution, setUserLevelDistribution] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalData, setModalData] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalColumns, setModalColumns] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  
  // Search states for enrollments
  const [studentSearch, setStudentSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [statusSearch, setStatusSearch] = useState("");
  
  // Search states for courses
  const [titleSearch, setTitleSearch] = useState("");
  
  // Search states for lessons
  const [lessonTitleSearch, setLessonTitleSearch] = useState("");
  const [lessonCourseSearch, setLessonCourseSearch] = useState("");
  const [coursesForLessons, setCoursesForLessons] = useState([]);
  
  // Search states for placement test results
  const [placementTestSearch, setPlacementTestSearch] = useState("");
  
  // Search states for vocabulary sets
  const [vocabularySetSearch, setVocabularySetSearch] = useState("");
  
  // Search states for flashcards
  const [flashcardWordSearch, setFlashcardWordSearch] = useState("");
  const [flashcardVocabSetSearch, setFlashcardVocabSetSearch] = useState("");
  const [vocabSetsForFlashcards, setVocabSetsForFlashcards] = useState([]);
  
  // Search states for news
  const [newsSearch, setNewsSearch] = useState("");
  
  // Modal pagination state
  const [modalPageSize, setModalPageSize] = useState(5);

  // Function to get enrollment count for all courses
  const getEnrollmentCountsForCourses = async (courses) => {
    try {
      const enrollmentCountPromises = courses.map(async (course) => {
        try {
          const countRes = await getEnrollmentCountByCourse(course.id);
          return {
            ...course,
            enrollment_count: countRes.data.count || 0
          };
        } catch (error) {
          console.error(`Error getting enrollment count for course ${course.id}:`, error);
          return {
            ...course,
            enrollment_count: 0
          };
        }
      });
      
      return await Promise.all(enrollmentCountPromises);
    } catch (error) {
      console.error("Error getting enrollment counts:", error);
      return courses.map(course => ({ ...course, enrollment_count: 0 }));
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
        const [
          usersRes,
          coursesRes,
          lessonsRes,
          vocabRes,
          newsRes,
          enrollmentsRes,
          exerciseAnswersRes,
          placementTestsRes,
          flashcardsRes,
          progressRes
        ] = await Promise.all([
          getAllUser({ page: 1, limit: 100 }),
          getAllCourse({ page: 1, limit: 100 }),
          getAllLesson({ page: 1, limit: 100 }),
          getAllVocabularySet({ page: 1, limit: 100 }),
          getAllNews({ page: 1, limit: 100 }),
          getAllEnrollments({ page: 1, limit: 100 }),
          getAllExerciseAnswer({ page: 1, limit: 100 }),
          getAllPlacementTestResults({ page: 1, limit: 100 }),
          getAllFlashcard({ page: 1, limit: 100 }),
          getAllProgress({ page: 1, limit: 100 })
        ]);
      
      const today = new Date().toISOString().split('T')[0];
      const newUsersToday = usersRes.data.data?.filter(user => 
        user.created_at?.startsWith(today)
      ).length || 0;
      
      const newEnrollmentsToday = enrollmentsRes.data.data?.filter(enrollment => 
        enrollment.enrolled_at?.startsWith(today)
      ).length || 0;

      setStats({
        totalUsers: usersRes.data.pagination.total,
        totalCourses: coursesRes.pagination.total,
        totalLessons: lessonsRes.data.pagination.total,
        totalTopics: vocabRes.data.pagination.total,
        totalNews: newsRes.data.pagination.total,
        totalEnrollments: enrollmentsRes.data.pagination.total,
        totalExerciseAnswers: exerciseAnswersRes.data.pagination.total,
        totalPlacementTests: placementTestsRes.data.pagination.total,
        totalVocabulary: flashcardsRes.data.pagination.total,
        newUsersToday,
        newEnrollmentsToday,
      });

      const [
        popularExercisesRes,
        popularCoursesRes
      ] = await Promise.all([
        getPopularExercises(10),
        getPopularCourses(10)
      ]);

      setPopularExercises(popularExercisesRes.data || []);
      setPopularCourses(popularCoursesRes.data || []);

      // Calculate user level distribution from real data (exclude Admin users)
      const userLevels = usersRes.data.data?.reduce((acc, user) => {
        // Chỉ tính những user không phải Admin
        if (user.role && user.role.toLowerCase() === 'admin') {
          return acc;
        }
        const level = user.level || 'a1';
        acc[level] = (acc[level] || 0) + 1;
        return acc;
      }, {}) || {};

      const totalNonAdminUsers = Object.values(userLevels).reduce((sum, count) => sum + count, 0);
      const userLevelDistribution = [
        { 
          name: 'A1 (Sơ cấp)', 
          value: userLevels.a1 || 0,
          percentage: totalNonAdminUsers > 0 ? Math.round((userLevels.a1 || 0) / totalNonAdminUsers * 100) : 0,
          color: getLevelHexColor('a1')
        },
        { 
          name: 'A2 (Sơ trung cấp)', 
          value: userLevels.a2 || 0,
          percentage: totalNonAdminUsers > 0 ? Math.round((userLevels.a2 || 0) / totalNonAdminUsers * 100) : 0,
          color: getLevelHexColor('a2')
        },
        { 
          name: 'B1 (Trung cấp)', 
          value: userLevels.b1 || 0,
          percentage: totalNonAdminUsers > 0 ? Math.round((userLevels.b1 || 0) / totalNonAdminUsers * 100) : 0,
          color: getLevelHexColor('b1')
        },
        { 
          name: 'B2 (Trung cao cấp)', 
          value: userLevels.b2 || 0,
          percentage: totalNonAdminUsers > 0 ? Math.round((userLevels.b2 || 0) / totalNonAdminUsers * 100) : 0,
          color: getLevelHexColor('b2')
        }
      ].filter(item => item.value > 0);
      setUserLevelDistribution(userLevelDistribution);
      // Generate monthly stats from real data (last 6 months)
      const monthlyStats = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const month = date.toLocaleDateString('vi-VN', { month: 'short' });
        
        // Count users created in this month
        const monthUsers = usersRes.data.data?.filter(user => {
          if (!user.createdAt) return false;
          const userDate = new Date(user.createdAt);
          return userDate.getMonth() === date.getMonth() && userDate.getFullYear() === date.getFullYear();
        }).length || 0;

        // Count enrollments in this month
        const monthEnrollments = enrollmentsRes.data.data?.filter(enrollment => {
          if (!enrollment.enrolled_at) return false;
          const enrollmentDate = new Date(enrollment.enrolled_at);
          return enrollmentDate.getMonth() === date.getMonth() && enrollmentDate.getFullYear() === date.getFullYear();
        }).length || 0;
        
         // Count course completions in this month (status = 'completed' and completed_at in this month)
         const monthCourseCompletions = enrollmentsRes.data.data?.filter(enrollment => {
           if (!enrollment.completed_at || enrollment.status !== 'completed') return false;
           const completedDate = new Date(enrollment.completed_at);
           return completedDate.getMonth() === date.getMonth() && completedDate.getFullYear() === date.getFullYear();
         }).length || 0;

        // Count placement test results in this month
        const monthPlacementTests = placementTestsRes.data.data?.filter(result => {
          if (!result.completed_at) return false;
          const resultDate = new Date(result.completed_at);
          return resultDate.getMonth() === date.getMonth() && resultDate.getFullYear() === date.getFullYear();
        }).length || 0;

         monthlyStats.push({
           month,
           "Học viên mới": monthUsers,
           "Đăng ký khóa học": monthEnrollments,
           "Hoàn thành khóa học": monthCourseCompletions,
           "Làm bài test đầu vào": monthPlacementTests
         });
      }
      setMonthlyStats(monthlyStats);


    } catch (error) {
      message.error({
        content: "Không thể tải dữ liệu dashboard!",
        style: { marginTop: '8vh' }
      });
      console.error("Dashboard fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Function to handle card click for users
  const handleCardClick = async (type) => {
    setModalLoading(true);
    setModalVisible(true);
    
    try {
      if (type === 'users') {
        setModalTitle("Danh sách người dùng");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Tên đăng nhập', dataIndex: 'username', key: 'username' },
          { title: 'Họ tên', dataIndex: 'fullname', key: 'fullname' },
          {
            title: "Vai trò",
            dataIndex: "role",
            key: "role",
            render: (role) => (
              <Tag color={role === "admin" ? "purple" : "blue"}>
                {role === "admin" ? "Quản trị viên" : "Học viên"}
              </Tag>
            ),
          },
          { title: 'Email', dataIndex: 'email', key: 'email' },
          {
            title: "Level",
            dataIndex: "level",
            key: "level",
            render: (level) => (
              <Tag color={getLevelTagColor(level)}>{getLevelDisplayName(level)}</Tag>
            )
          },
        ]);
        
        const usersRes = await getAllUsersForDashboard({ page: 1, limit: 1000 });
        setModalData(usersRes.data.data || []);
        setFilteredData(usersRes.data.data || []);
      } else if (type === 'enrollments') {
        setModalTitle("Danh sách đăng ký khóa học");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Học viên', dataIndex: 'user_fullname', key: 'user_fullname' },
          { title: 'Tên đăng nhập', dataIndex: 'user_username', key: 'user_username' },
          { title: 'Email', dataIndex: 'user_email', key: 'user_email' },
          { title: 'Khóa học', dataIndex: 'course_title', key: 'course_title' },
          { 
            title: 'Cấp độ khóa học', 
            dataIndex: 'course_level', 
            key: 'course_level',
            render: (level) => getLevelDisplayName(level)
          },
          { 
            title: 'Ngày đăng ký', 
            dataIndex: 'enrolled_at', 
            key: 'enrolled_at',
            render: (date) => {
              if (!date) return '';
              const d = new Date(date);
              const pad = (n) => n.toString().padStart(2, '0');
              const day = pad(d.getDate());
              const month = pad(d.getMonth() + 1);
              const year = d.getFullYear();
              return `${day}/${month}/${year}`;
            }
          },
        ]);
        
        const enrollmentsRes = await getAllEnrollmentsForDashboard({ page: 1, limit: 1000 });
        setModalData(enrollmentsRes.data.data || []);
        setFilteredData(enrollmentsRes.data.data || []);
      } else if (type === 'courses') {
        setModalTitle("Danh sách khóa học");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Tên khóa học', dataIndex: 'title', key: 'title' },
          { 
            title: 'Giá', 
            dataIndex: 'price', 
            key: 'price',
            render: (price) => {
              if (!price) return '0 VND';
              return `${Number(price).toLocaleString()} VND`;
            },
            width: 120
          },
          { 
            title: 'Cấp độ', 
            dataIndex: 'level', 
            key: 'level',
            render: (level) => getLevelDisplayName(level),
            width: 140
          },
          { 
            title: 'Tổng số bài học', 
            dataIndex: 'total_lessons', 
            key: 'total_lessons',
            align: 'center',
            width: 120
          },
          { 
            title: 'Số học viên', 
            dataIndex: 'enrollment_count', 
            key: 'enrollment_count',
            render: (count) => count || 0,
            align: 'center',
            width: 100
          },
          { 
            title: 'Mô tả', 
            dataIndex: 'description', 
            key: 'description',
            render: (description) => {
              if (!description) return '';
              return description.length > 80 ? `${description.substring(0, 80)}...` : description;
            },
            ellipsis: true,
            width: 200
          },
        ]);
        const coursesRes = await getAllCoursesForDashboard({ page: 1, limit: 1000 });
        const coursesWithEnrollmentCount = await getEnrollmentCountsForCourses(coursesRes.data.data || []);
        setModalData(coursesWithEnrollmentCount);
        setFilteredData(coursesWithEnrollmentCount);
      } else if (type === 'lessons') {
        setModalTitle("Danh sách bài học");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Tên bài học', dataIndex: 'title', key: 'title' },
          { title: 'Khóa học', dataIndex: 'course_title', key: 'course_title' },
          { 
            title: 'Thứ tự', 
            dataIndex: 'sort_order', 
            key: 'sort_order',
            align: 'center',
            width: 80
          },
          { 
            title: 'Ngày tạo', 
            dataIndex: 'created_at', 
            key: 'created_at',
            render: (date) => {
              if (!date) return '';
              const d = new Date(date);
              const pad = (n) => n.toString().padStart(2, '0');
              const day = pad(d.getDate());
              const month = pad(d.getMonth() + 1);
              const year = d.getFullYear();
              return `${day}/${month}/${year}`;
            }
          },
          { 
            title: 'Ngày cập nhật', 
            dataIndex: 'updated_at', 
            key: 'updated_at',
            render: (date) => {
              if (!date) return '';
              const d = new Date(date);
              const pad = (n) => n.toString().padStart(2, '0');
              const day = pad(d.getDate());
              const month = pad(d.getMonth() + 1);
              const year = d.getFullYear();
              return `${day}/${month}/${year}`;
            }
          }
        ]);
        
        // Lấy danh sách khóa học cho dropdown
        const coursesRes = await getAllCoursesForDashboard({ page: 1, limit: 1000 });
        setCoursesForLessons(coursesRes.data.data || []);
        
        const lessonsRes = await getAllLessonsForDashboard({ page: 1, limit: 1000 });
        setModalData(lessonsRes.data.data || []);
        setFilteredData(lessonsRes.data.data || []);
      } else if (type === 'placement-tests') {
        setModalTitle("Danh sách làm bài test đầu vào");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Học viên', dataIndex: ['User', 'fullname'], key: 'user_fullname' },
          { title: 'Email', dataIndex: ['User', 'email'], key: 'user_email' },
          { title: 'Tên đăng nhập', dataIndex: ['User', 'username'], key: 'user_username' },
          { title: 'Bài test', dataIndex: ['PlacementTest', 'title'], key: 'test_title' },
          { 
            title: 'Điểm số', 
            dataIndex: 'score', 
            key: 'score',
            align: 'center',
            width: 80
          },
          { 
            title: 'Ngày hoàn thành', 
            dataIndex: 'completed_at', 
            key: 'completed_at',
            render: (date) => {
              if (!date) return '';
              const d = new Date(date);
              const pad = (n) => n.toString().padStart(2, '0');
              const day = pad(d.getDate());
              const month = pad(d.getMonth() + 1);
              const year = d.getFullYear();
              return `${day}/${month}/${year}`;
            }
          }
        ]);
        
        const placementTestRes = await getAllPlacementTestResultsForDashboard({ page: 1, limit: 1000 });
        setModalData(placementTestRes.data.data || []);
        setFilteredData(placementTestRes.data.data || []);
      } else if (type === 'vocabulary-sets') {
        setModalTitle("Danh sách chủ đề từ vựng");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Tên chủ đề', dataIndex: 'title', key: 'title' },
          { title: 'Tổng số từ vựng', dataIndex: 'total_words', key: 'total_words', align: 'center' },
        ]);
        const vocabularySetsRes = await getAllVocabularySetsForDashboard({ page: 1, limit: 1000 });
        setModalData(vocabularySetsRes.data.data || []);
        setFilteredData(vocabularySetsRes.data.data || []);
      } else if (type === 'flashcards') {
        setModalTitle("Danh sách từ vựng");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Từ vựng', dataIndex: 'word', key: 'word' },
          { title: 'Phiên âm', dataIndex: 'phonetic', key: 'phonetic' },
          { 
            title: 'Loại từ', 
            dataIndex: 'word_type', 
            key: 'word_type',
            render: (wordType) => getWordTypeInVietnamese(wordType) || '-'
          },
          { 
            title: 'Định nghĩa', 
            dataIndex: 'definition', 
            key: 'definition',
            render: (definition) => truncateText(definition, 80),
            ellipsis: true
          },
          { 
            title: 'Bộ từ vựng', 
            dataIndex: 'vocabulary_set_title', 
            key: 'vocabulary_set_title',
            render: (text) => <Tag color="blue">{text}</Tag>
          },
          { 
            title: 'Ví dụ', 
            dataIndex: 'example_sentence', 
            key: 'example_sentence',
            render: (example) => truncateText(example, 80),
            ellipsis: true
          },
          { 
            title: 'Dịch nghĩa ví dụ', 
            dataIndex: 'example_translation', 
            key: 'example_translation',
            render: (translation) => truncateText(translation, 80),
            ellipsis: true
          },
          { 
            title: 'Hình ảnh', 
            dataIndex: 'image_url', 
            key: 'image_url',
            render: (url) =>
              url ? (
                <img src={url} alt="flashcard" style={{ width: 60, height: 60, objectFit: "cover" }} />
              ) : (
                <Text type="secondary">Không có</Text>
              )
          },
          { 
            title: 'Âm thanh', 
            dataIndex: 'audio_url', 
            key: 'audio_url',
            render: (url) =>
              url ? (
                <audio controls style={{ width: 120 }}>
                  <source src={url} type="audio/mpeg" />
                  Trình duyệt không hỗ trợ
                </audio>
              ) : (
                <Text type="secondary">Không có</Text>
              )
          }
        ]);
        
        // Lấy danh sách chủ đề từ vựng cho dropdown
        const vocabSetsRes = await getAllVocabularySetsForDashboard({ page: 1, limit: 1000 });
        setVocabSetsForFlashcards(vocabSetsRes.data.data || []);
        
        const flashcardsRes = await getAllFlashcardsForDashboard({ page: 1, limit: 1000 });
        setModalData(flashcardsRes.data.data || []);
        setFilteredData(flashcardsRes.data.data || []);
      } else if (type === 'news') {
        setModalTitle("Danh sách tin tức");
        setModalColumns([
          { 
            title: 'STT', 
            key: 'stt',
            render: (_, __, index) => index + 1,
            width: 60,
            align: 'center'
          },
          { title: 'Tiêu đề', dataIndex: 'title', key: 'title' },
          { title: 'Slug', dataIndex: 'slug', key: 'slug' },
          { 
            title: 'Tóm tắt', 
            dataIndex: 'summary', 
            key: 'summary',
            render: (summary) => truncateText(summary, 80),
            ellipsis: true
          },
          { 
            title: 'Hình ảnh', 
            dataIndex: 'thumbnail_url', 
            key: 'thumbnail_url',
            render: (url) => url ? <Image src={url} alt="thumbnail" width={60} /> : <Text type="secondary">No image</Text>
          },
          { 
            title: 'Trạng thái', 
            dataIndex: 'is_published', 
            key: 'is_published',
            align: 'center',
            render: (val) => (
              <Tag color={val ? "green" : "red"}>
                {val ? "Đã xuất bản" : "Nháp"}
              </Tag>
            )
          }
        ]);
        
        const newsRes = await getAllNewsForDashboard({ page: 1, limit: 1000 });
        setModalData(newsRes.data.data || []);
        setFilteredData(newsRes.data.data || []);
      }
    } catch (error) {
      message.error("Không thể tải dữ liệu!");
      console.error("Error fetching data:", error);
    } finally {
      setModalLoading(false);
    }
  };

  // Function to handle search
  const handleSearch = async () => {
    setModalLoading(true);
    
    try {
      let response;
      
      if (modalTitle === "Danh sách người dùng") {
        const searchParams = { page: 1, limit: 1000, search: searchText };
        response = await getAllUsersForDashboard(searchParams);
      } else if (modalTitle === "Danh sách đăng ký khóa học") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          student: studentSearch,
          course: courseSearch,
          status: statusSearch
        };
        response = await getAllEnrollmentsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách khóa học") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: titleSearch
        };
        response = await getAllCoursesForDashboard(searchParams);
        // Get enrollment counts for searched courses
        const coursesWithEnrollmentCount = await getEnrollmentCountsForCourses(response.data.data || []);
        setFilteredData(coursesWithEnrollmentCount);
        return; // Early return to avoid setting filteredData again
      } else if (modalTitle === "Danh sách bài học") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: lessonTitleSearch,
          course_id: lessonCourseSearch
        };
        response = await getAllLessonsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách làm bài test đầu vào") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          keyword: placementTestSearch
        };
        response = await getAllPlacementTestResultsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách chủ đề từ vựng") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: vocabularySetSearch
        };
        response = await getAllVocabularySetsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách từ vựng") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          word: flashcardWordSearch,
          vocabulary_set_id: flashcardVocabSetSearch
        };
        response = await getAllFlashcardsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách tin tức") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: newsSearch
        };
        response = await getAllNewsForDashboard(searchParams);
      }
      
      setFilteredData(response.data.data || []);
    } catch (error) {
      console.error("Error searching:", error);
      message.error("Lỗi khi tìm kiếm!");
      setFilteredData(modalData);
    } finally {
      setModalLoading(false);
    }
  };

  // Function to handle reset search
  const handleReset = async () => {
    setSearchText("");
    setStudentSearch("");
    setCourseSearch("");
    setStatusSearch("");
    setTitleSearch("");
    setLessonTitleSearch("");
    setLessonCourseSearch("");
    setPlacementTestSearch("");
    setVocabularySetSearch("");
    setFlashcardWordSearch("");
    setFlashcardVocabSetSearch("");
    setNewsSearch("");
    setModalLoading(true);
    
    try {
      let response;
      
      if (modalTitle === "Danh sách người dùng") {
        const searchParams = { page: 1, limit: 1000, search: "" };
        response = await getAllUsersForDashboard(searchParams);
      } else if (modalTitle === "Danh sách đăng ký khóa học") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          student: "",
          course: "",
          status: ""
        };
        response = await getAllEnrollmentsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách khóa học") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: ""
        };
        response = await getAllCoursesForDashboard(searchParams);
        // Get enrollment counts for all courses
        const coursesWithEnrollmentCount = await getEnrollmentCountsForCourses(response.data.data || []);
        setFilteredData(coursesWithEnrollmentCount);
        return; // Early return to avoid setting filteredData again
      } else if (modalTitle === "Danh sách bài học") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: "",
          course_id: ""
        };
        response = await getAllLessonsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách làm bài test đầu vào") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          keyword: ""
        };
        response = await getAllPlacementTestResultsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách chủ đề từ vựng") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: ""
        };
        response = await getAllVocabularySetsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách từ vựng") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          word: "",
          vocabulary_set_id: ""
        };
        response = await getAllFlashcardsForDashboard(searchParams);
      } else if (modalTitle === "Danh sách tin tức") {
        const searchParams = { 
          page: 1, 
          limit: 1000, 
          title: ""
        };
        response = await getAllNewsForDashboard(searchParams);
      }
      
      setFilteredData(response.data.data || []);
    } catch (error) {
      console.error("Error resetting:", error);
      message.error("Lỗi khi reset!");
      setFilteredData(modalData);
    } finally {
      setModalLoading(false);
    }
  };

  // Reset search when modal closes
  const handleModalClose = () => {
    setModalVisible(false);
    setSearchText("");
    setStudentSearch("");
    setCourseSearch("");
    setStatusSearch("");
    setTitleSearch("");
    setLessonTitleSearch("");
    setLessonCourseSearch("");
    setPlacementTestSearch("");
    setVocabularySetSearch("");
    setFlashcardWordSearch("");
    setFlashcardVocabSetSearch("");
    setNewsSearch("");
    setModalPageSize(5);
    setFilteredData([]);
  };

  // Màu sắc cho biểu đồ
  const COLORS = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16'];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Đang tải dữ liệu dashboard...</div>
      </div>
    );
  }

  return (
    <div
      className="container"
      style={{ paddingBottom: "32px" }}
    >
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: "24px" }}>
          <Title level={2} style={{ margin: 0 }}>
            Dashboard Quản trị
          </Title>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchDashboardData}
              loading={loading}
            >
              Làm mới
            </Button>
          </div>
        </div>

        {/* Thống kê tổng quan */}
        <Row gutter={[16, 16]} style={{ marginBottom: "32px" }}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              onClick={() => handleCardClick('users')}
              hoverable
            >
              <Statistic
                title="Người dùng"
                value={stats.totalUsers}
                prefix={<UserOutlined />}
                valueStyle={{ color: "#1890ff" }}
                // suffix={
                //   <div style={{ fontSize: '12px', color: '#52c41a' }}>
                //     <RiseOutlined /> +{stats.newUsersToday} hôm nay
                //   </div>
                // }
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              onClick={() => handleCardClick('enrollments')}
              hoverable
            >
              <Statistic
                title="Đăng ký khóa học"
                value={stats.totalEnrollments}
                prefix={<TeamOutlined />}
                valueStyle={{ color: "#13c2c2" }}
                // suffix={
                //   <div style={{ fontSize: '12px', color: '#52c41a' }}>
                //     <RiseOutlined /> +{stats.newEnrollmentsToday} hôm nay
                //   </div>
                // }
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              onClick={() => handleCardClick('courses')}
              hoverable
            >
              <Statistic
                title="Khóa học"
                value={stats.totalCourses}
                prefix={<BookOutlined />}
                valueStyle={{ color: "#faad14" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              hoverable
              onClick={() => handleCardClick('lessons')}
            >
              <Statistic
                title="Bài học"
                value={stats.totalLessons}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              hoverable
              onClick={() => handleCardClick('placement-tests')}
            >
              <Statistic
                title="Số lượng làm bài test đầu vào"
                value={stats.totalPlacementTests}
                prefix={<BarChartOutlined />}
                valueStyle={{ color: "#722ed1" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              hoverable
              onClick={() => handleCardClick('vocabulary-sets')}
            >
              <Statistic
                title="Chủ đề từ vựng"
                value={stats.totalTopics}
                prefix={<ExclamationCircleOutlined />}
                valueStyle={{ color: "#fa8c16" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              hoverable
              onClick={() => handleCardClick('flashcards')}
            >
              <Statistic
                title="Từ vựng"
                value={stats.totalVocabulary}
                prefix={<ExclamationCircleOutlined />}
                valueStyle={{ color: "#eb2f96" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Card 
              style={{ borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", cursor: "pointer" }}
              hoverable
              onClick={() => handleCardClick('news')}
            >
              <Statistic
                title="Tin tức"
                value={stats.totalNews}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: "#f5222d" }}
              />
            </Card>
          </Col>
        </Row>

        {/* Biểu đồ thống kê */}
        <Row gutter={[24, 24]} style={{ marginBottom: "32px" }}>
          {/* Xu hướng theo tháng */}
          <Col span={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <CalendarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                  Xu hướng hoạt động 6 tháng gần đây
                </div>
              }
              style={{ height: '400px' }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="Học viên mới" stackId="1" stroke="#1890ff" fill="#1890ff" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Đăng ký khóa học" stackId="1" stroke="#52c41a" fill="#52c41a" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Hoàn thành khóa học" stackId="1" stroke="#faad14" fill="#faad14" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Làm bài test đầu vào" stackId="1" stroke="#722ed1" fill="#722ed1" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Phân bố cấp độ người dùng */}
          <Col span={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <BarChartOutlined style={{ marginRight: '8px', color: '#722ed1' }} />
                  Phân bố cấp độ người dùng
                </div>
              }
              style={{ height: '400px' }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={userLevelDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                    outerRadius={120}
                    // innerRadius={20}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {userLevelDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name) => [value, 'Số lượng']}
                    labelFormatter={(label) => `Cấp độ: ${label}`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]} style={{ marginBottom: "32px" }}>
          {/* Bài tập được làm nhiều nhất */}
          <Col span={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <TrophyOutlined style={{ marginRight: '8px', color: '#faad14' }} />
                  Bài tập được làm nhiều nhất
                </div>
              }
              style={{ height: '400px' }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={popularExercises}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="title" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [value, 'Số học viên đã làm']}
                    labelFormatter={(label) => `Bài tập: ${label}`}
                  />
                  <Bar dataKey="completion_count" fill="#1890ff" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Khóa học phổ biến nhất */}
          <Col span={12}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <BookOutlined style={{ marginRight: '8px', color: '#52c41a' }} />
                  Khóa học phổ biến nhất
                </div>
              }
              style={{ height: '400px' }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={popularCourses}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="title" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [value, 'Số học viên']}
                    labelFormatter={(label) => `Khóa học: ${label}`}
                  />
                  <Bar dataKey="enrollment_count" fill="#52c41a" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

      </Card>

      {/* Modal hiển thị chi tiết người dùng */}
      <Modal
        title={<span style={{ fontSize: 25, fontWeight: 'bold' }}>{modalTitle}</span>}
        open={modalVisible}
        onCancel={handleModalClose}
        footer={null}
        width="90%"
        style={{ top: 60 }}
        bodyStyle={{ maxHeight: '70vh', overflow: 'auto' }}
      >
        <Spin spinning={modalLoading}>
          {/* Search Input - giống trang quản lý người dùng */}
          <div style={{ marginBottom: 16, marginTop: 16 }}>
            {modalTitle === "Danh sách người dùng" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm họ tên/tài khoản"
                  name="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : modalTitle === "Danh sách đăng ký khóa học" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm học viên"
                  name="student"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 180 }}
                />
                <Input
                  placeholder="Tìm kiếm khóa học"
                  name="course"
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 180 }}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : modalTitle === "Danh sách khóa học" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm tên khóa học"
                  name="title"
                  value={titleSearch}
                  onChange={(e) => setTitleSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : modalTitle === "Danh sách bài học" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm tên bài học"
                  name="title"
                  value={lessonTitleSearch}
                  onChange={(e) => setLessonTitleSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Select
                  placeholder="Chọn khóa học"
                  value={lessonCourseSearch || undefined}
                  onChange={setLessonCourseSearch}
                  allowClear
                  style={{ width: 200 }}
                  options={coursesForLessons.map(course => ({
                    value: course.id,
                    label: course.title
                  }))}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : modalTitle === "Danh sách làm bài test đầu vào" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm học viên/email/bài test"
                  name="keyword"
                  value={placementTestSearch}
                  onChange={(e) => setPlacementTestSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : modalTitle === "Danh sách chủ đề từ vựng" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm tên chủ đề từ vựng"
                  name="title"
                  value={vocabularySetSearch}
                  onChange={(e) => setVocabularySetSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : modalTitle === "Danh sách từ vựng" ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm từ vựng"
                  name="word"
                  value={flashcardWordSearch}
                  onChange={(e) => setFlashcardWordSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Select
                  placeholder="Chọn chủ đề từ vựng"
                  value={flashcardVocabSetSearch || undefined}
                  onChange={setFlashcardVocabSetSearch}
                  allowClear
                  style={{ width: 200 }}
                  options={vocabSetsForFlashcards.map(vocabSet => ({
                    value: vocabSet.id,
                    label: vocabSet.title
                  }))}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Input
                  placeholder="Tìm kiếm tiêu đề tin tức"
                  name="title"
                  value={newsSearch}
                  onChange={(e) => setNewsSearch(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  style={{ width: 200 }}
                />
                <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
                <Button danger onClick={handleReset}>Hủy</Button>
              </div>
            )}
          </div>
          
          <Table
            bordered
            columns={modalColumns}
            dataSource={filteredData}
            rowKey={(record, index) => record.id || index}
            pagination={{
              pageSize: modalPageSize,
              showSizeChanger: true,
              pageSizeOptions: ['5', '10', '20', '50'],
              showTotal: (total) => `Tổng số ${total} bản ghi`,
              onShowSizeChange: (current, size) => setModalPageSize(size),
            }}
            scroll={{ x: 'max-content' }}
          />
        </Spin>
      </Modal>
    </div>
  );
}
