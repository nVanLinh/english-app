
import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Layout } from "antd";
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import LoginPage from "./pages/login/LoginPage";
import RegisterPage from "./pages/login/RegisterPage";
import AdminDashboard from "./pages/admin/adminDashboard/AdminDashboard";
import CourseManagementPage from "./pages/admin/courseManage";
import ForgotPasswordPage from "./pages/login/ForgotPasswordPage";
import ChangePasswordPage from "./pages/login/ChangePasswordPage";
import LessonManagementPage from "./pages/admin/lessonManage";
import ExerciseManagementPage from "./pages/admin/exerciseManage";
import FlashcardManagementPage from "./pages/admin/flashcardManage";
import CreateCoursePage from "./pages/admin/courseManage/Create";
import UpdateCoursePage from "./pages/admin/courseManage/Update";
import CreateLessonPage from "./pages/admin/lessonManage/Create";
import UpdateLessonPage from "./pages/admin/lessonManage/Update";
import CreateExercisePage from "./pages/admin/exerciseManage/Create";
import UpdateExercisePage from "./pages/admin/exerciseManage/Update";
import ExerciseQuestionManagementPage from "./pages/admin/exerciseQuestionManage";
import CreateExerciseQuestionPage from "./pages/admin/exerciseQuestionManage/Create";
import UpdateExerciseQuestionPage from "./pages/admin/exerciseQuestionManage/Update";
import ExerciseAnswerManagementPage from "./pages/admin/exerciseAnswerManage";
import UpdateExerciseAnswerPage from "./pages/admin/exerciseQuestionManage/Update";
import CreateExerciseAnswerPage from "./pages/admin/exerciseAnswerManage/Create";
import UserManagementPage from "./pages/admin/userManage";
import CreateUserPage from "./pages/admin/userManage/Create";
import UpdateUserPage from "./pages/admin/userManage/Update";
import CreateFlashcardPage from "./pages/admin/flashcardManage/Create";
import UpdateFlashcardPage from "./pages/admin/flashcardManage/Update";
import VocabularySetManagementPage from "./pages/admin/vocabularySetManage";
import CreateVocabularySetPage from "./pages/admin/vocabularySetManage/Create";
import UpdateVocabularySetPage from "./pages/admin/vocabularySetManage/Update";
import NewsManagementPage from "./pages/admin/newsManage";
import CreateNewsPage from "./pages/admin/newsManage/Create";
import UpdateNewsPage from "./pages/admin/newsManage/Update";
import PlacementTestManagementPage from "./pages/admin/placementTestManage";
import CreatePlacementTestPage from "./pages/admin/placementTestManage/Create";
import UpdatePlacementTestPage from "./pages/admin/placementTestManage/Update";
import PlacementTestQuestionManagementPage from "./pages/admin/placementTestQuestionManage";
import CreatePlacementTestQuestionPage from "./pages/admin/placementTestQuestionManage/Create";
import UpdatePlacementTestQuestionPage from "./pages/admin/placementTestQuestionManage/Update";
import PlacementTestResultManagementPage from "./pages/admin/placementTestResultManage";
import HomePage from "./pages/student/home/HomePage";
import CoursesPage from "./pages/student/courses/CoursesPage";
import CourseDetailPage from "./pages/student/courseDetail/CourseDetailPage";
import ProgressPage from "./pages/student/progress/ProgressPage";
import ProfilePage from "./pages/student/profile/ProfilePage";
import NewsPage from "./pages/student/news/NewsPage";
import NewsDetailPage from "./pages/student/newsDetail/NewsDetailPage";
import LessonPage from "./pages/student/lesson/LessonPage";
import FlashcardsPage from "./pages/student/flashcards/FlashcardsPage";
import FlashcardsByTopicPage from "./pages/student/flashcardsByTopic/FlashcardsByTopicPage";
import FlashcardPracticePage from "./pages/student/flashcardPractice/FlashcardPracticePage";
import PlacementTestPage from "./pages/student/placementTest/PlacementTestPage";
import PlacementTestReviewPage from "./pages/student/placementTest/PlacementTestReviewPage";
import MyCoursesPage from "./pages/student/myCourse/MyCoursesPage";

const { Content } = Layout;

function App() {
  const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, [pathname]);
    return null;
  };

  return (
    <Router>
      <ScrollToTop />
      <Layout className="min-h-screen">
        <Header />
        <Content className="flex-1">
          <Routes>
            {/* Common routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:slug" element={<NewsDetailPage />} />
            <Route path="/courses/:id/lesson" element={<LessonPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/flashcards/list/:id" element={<FlashcardsByTopicPage />} />
            <Route path="/flashcards/list/:id/review" element={<FlashcardPracticePage />} />
            <Route path="/my-courses" element={<MyCoursesPage />} />
            <Route path="/placement-test" element={<PlacementTestPage />} />
            <Route path="/placement-test/review" element={<PlacementTestReviewPage />} />
            {/* <Route path="/my-courses/:id" element={<MyCourseDetailPage />} /> */}
            {/* Admin routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/users-create" element={<CreateUserPage />} />
            <Route path="/admin/users-update/:id" element={<UpdateUserPage />} />

            <Route path="/admin/courses" element={<CourseManagementPage />} />
            <Route path="/admin/courses-create" element={<CreateCoursePage />} />
            <Route path="/admin/courses-update/:id" element={<UpdateCoursePage />} />

            <Route path="/admin/lessons" element={<LessonManagementPage />} />
            <Route path="/admin/lessons-create" element={<CreateLessonPage />} />
            <Route path="/admin/lessons-update/:id" element={<UpdateLessonPage />} />

            <Route path="/admin/exercises" element={<ExerciseManagementPage />} />
            <Route path="/admin/exercises-create" element={<CreateExercisePage />} />
            <Route path="/admin/exercises-update/:id" element={<UpdateExercisePage />} />

            <Route path="/admin/exercises/questions" element={<ExerciseQuestionManagementPage />} />
            <Route path="/admin/exercises/questions-create" element={<CreateExerciseQuestionPage />} />
            <Route path="/admin/exercises/questions-update/:id" element={<UpdateExerciseQuestionPage />} />

            <Route path="/admin/exercises/answers" element={<ExerciseAnswerManagementPage />} />
            <Route path="/admin/exercises/answers-create" element={<CreateExerciseAnswerPage />} />
            <Route path="/admin/exercises/answers-update/:id" element={<UpdateExerciseAnswerPage />} />

            <Route path="/admin/flashcards" element={<FlashcardManagementPage />} />
            <Route path="/admin/flashcards-create" element={<CreateFlashcardPage />} />
            <Route path="/admin/flashcards-update/:id" element={<UpdateFlashcardPage />} />

            <Route path="/admin/vocabulary-set" element={<VocabularySetManagementPage />} />
            <Route path="/admin/vocabulary-set-create" element={<CreateVocabularySetPage />} />
            <Route path="/admin/vocabulary-set-update/:id" element={<UpdateVocabularySetPage />} />

            <Route path="/admin/news" element={<NewsManagementPage />} />
            <Route path="/admin/news-create" element={<CreateNewsPage />} />
            <Route path="/admin/news-update/:id" element={<UpdateNewsPage />} />

            <Route path="/admin/placement-tests" element={<PlacementTestManagementPage />} />
            <Route path="/admin/placement-tests-create" element={<CreatePlacementTestPage />} />
            <Route path="/admin/placement-tests-update/:id" element={<UpdatePlacementTestPage />} />

            <Route path="/admin/placement-test-questions" element={<PlacementTestQuestionManagementPage />} />
            <Route path="/admin/placement-test-questions-create" element={<CreatePlacementTestQuestionPage />} />
            <Route path="/admin/placement-test-questions-update/:id" element={<UpdatePlacementTestQuestionPage />} />

            <Route path="/admin/placement-test-results" element={<PlacementTestResultManagementPage />} />

            {/* Catch-all route */}
          </Routes>
        </Content>
        <Footer />
      </Layout>
    </Router>
  );
}

export default App;
