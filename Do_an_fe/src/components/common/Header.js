import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Avatar, Menu, Layout, Dropdown } from "antd";
import { UserOutlined, MenuOutlined, LogoutOutlined } from "@ant-design/icons";
import { logout } from "../../api/auth";

const { Header: AntHeader } = Layout;

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [collapsed, setCollapsed] = useState(false);


  // Lấy trạng thái đăng nhập và vai trò từ localStorage
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userRole = localStorage.getItem("role");
  const isStudent = isLoggedIn && userRole === "user";
  const isAdminUser = isLoggedIn && userRole === "admin";


  // Lấy thông tin user từ localStorage
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const isLoginPage = location.pathname === "/login";
  const isRegisterPage = location.pathname === "/register";
  const isForgotPasswordPage = location.pathname === "/forgot-password";
  const isChangePassword = location.pathname === "/change-password";
  const isStudentPage = location.pathname.startsWith("/student");
  const isAdminPage = location.pathname.startsWith("/admin");
  const isLessonPage = location.pathname.endsWith("/lesson");

  const studentMenuItems = [
    {
      key: "/",
      label: <Link to="/">Trang chủ</Link>,
    },
    {
      key: "/courses",
      label: <Link to="/courses">Khóa học</Link>,
    },
    {
      key: "/flashcards",
      label: <Link to="/flashcards">Từ vựng</Link>,
    },
    // {
    //   key: "/community",
    //   label: <Link to="/community">Cộng đồng</Link>,
    // },
    {
      key: "/news",
      label: <Link to="/news">Tin tức</Link>,
    },
  ];

  // Khi có currentUser và role = "user" thì push thêm item
  if (currentUser && currentUser.role === "user") {
    // Thêm Test đầu vào ngay sau Trang chủ
    studentMenuItems.splice(1, 0, {
      key: "/placement-test",
      label: <Link to="/placement-test">Test đầu vào</Link>,
    });
    studentMenuItems.push({
      key: "/progress",
      label: <Link to="/progress">Tiến độ học tập</Link>,
    });
    studentMenuItems.push({
      key: "/my-courses",
      label: <Link to="/my-courses">Khóa học của tôi</Link>,
    });
  }

  const adminMenuItems = [
    {
      key: "/admin",
      label: <Link to="/admin">Dashboard</Link>,
    },
    {
      key: "/admin/users",
      label: <Link to="/admin/users">Người dùng</Link>,
    },
    {
      key: "/admin/courses",
      label: <Link to="/admin/courses">Khóa học</Link>,
    },
    {
      key: "/admin/lessons",
      label: <Link to="/admin/lessons">Bài học</Link>,
    },
    {
      key: "exercises",
      label: "Bài tập",
      children: [
        {
          key: "/admin/exercises",
          label: <Link to="/admin/exercises">Bài tập</Link>,
        },
        {
          key: "/admin/exercises/questions",
          label: <Link to="/admin/exercises/questions">Câu hỏi</Link>,
        },
        {
          key: "/admin/exercises/answers",
          label: <Link to="/admin/exercises/answers">Câu trả lời</Link>,
        },
      ],
    },
    {
      key: "vocabulary",
      label: "Từ vựng",
      children: [
        {
          key: "/admin/vocabulary-set",
          label: <Link to="/admin/vocabulary-set">Bộ từ vựng</Link>,
        },
        {
          key: "/admin/flashcards",
          label: <Link to="/admin/flashcards">Từ vựng</Link>,
        },
      ],
    },
    {
      key: "/admin/news",
      label: <Link to="/admin/news">Tin tức</Link>,
    },
    {
      key: "placement-tests",
      label: "Test đầu vào",
      children: [
        {
          key: "/admin/placement-tests",
          label: <Link to="/admin/placement-tests">Bài test</Link>,
        },
        {
          key: "/admin/placement-test-questions",
          label: <Link to="/admin/placement-test-questions">Câu hỏi bài test</Link>,
        },
        {
          key: "/admin/placement-test-results",
          label: <Link to="/admin/placement-test-results">Kết quả test</Link>,
        },
      ],
    },
    // {
    //   key: "/admin/statistics",
    //   label: <Link to="/admin/statistics">Thống kê</Link>,
    // },
    // {
    //   key: "/admin/settings",
    //   label: <Link to="/admin/settings">Cài đặt hệ thống</Link>,
    // },
  ];


  const getMenuItems = () => {
    // Ưu tiên kiểm tra role thực tế trước
    if (isAdminUser) return adminMenuItems;
    if (isStudent) return studentMenuItems;
    
    // Fallback dựa vào pathname nếu không có role rõ ràng
    if (isAdminPage) return adminMenuItems;
    if (isStudentPage) return studentMenuItems;
    
    return studentMenuItems; // Default to student menu
  };

  const userMenuItems = [
    {
      key: "profile",
      label: (
        <span style={{ color: "#009688" }}>
          <UserOutlined style={{ marginRight: 8 }} />Trang cá nhân
        </span>
      ),
      onClick: () => navigate("/profile"),
    },
    {
      key: "logout",
      label: (
        <span style={{ color: "#e53935" }}>
          <LogoutOutlined style={{ marginRight: 8 }} />Đăng Xuất
        </span>
      ),
      onClick: async () => {
        try {
          await logout();
        } catch (e) {
          console.error("Logout failed:", e.message);
        }
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("redirectAfterLogin");
        // setIsLoggedIn(false);
        navigate("/");
      },
    },
  ];

  if (isLoginPage || isRegisterPage || isForgotPasswordPage || isChangePassword || isLessonPage) {
    return null;
  }

  return (
    <AntHeader className="bg-white shadow-md h-16 sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 h-full flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center">
          <Link to="/" className="flex items-center space-x-3">
            <img
              src="/icon.png"
              alt="Logo"
              className="w-14 h-16 object-contain"
            />
          </Link>
        </div>

        {/* Navigation Menu - Desktop */}
        <div className="hidden md:flex flex-auto justify-center px-4">
          <Menu
            mode="horizontal"
            selectedKeys={
              location.pathname.startsWith("/courses")
                ? ["/courses"]
                : location.pathname.startsWith("/flashcards")
                  ? ["/flashcards"]
                  : [location.pathname]
            }
            items={getMenuItems()}
            className="border-none bg-transparent flex-auto justify-center"
            overflowedIndicator={null}
          />
        </div>

        {/* User Section */}
        <div className="flex items-center space-x-3">
          {/* Mobile Menu Button */}
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-100 transition-colors"
          />

          {/* Login/Register */}
          {currentUser ? (
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomLeft"
              trigger={["hover"]}
            >
              <div className="flex items-center space-x-2 cursor-pointer px-3 py-2 rounded-lg transition-colors">
                <Avatar
                  icon={<UserOutlined />}
                  className="bg-gradient-to-br from-blue-500 to-purple-600"
                  size="large"
                />
                <span className="hidden lg:inline text-blue-700 font-semibold text-lg">
                  {currentUser.username}
                </span>
              </div>
            </Dropdown>
          ) : (
            <div className="flex items-center space-x-2">
              <Button
                type="primary"
                ghost
                onClick={() => navigate("/login")}
                className="hidden sm:inline-flex items-center px-6 py-5 border border-gray-300 rounded-full text-gray-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                Đăng nhập
              </Button>
              <Button
                type="primary"
                onClick={() => navigate("/register")}
                className="hidden sm:inline-flex items-center px-6 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
              >
                Đăng ký
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {collapsed && (
        <div className="absolute top-16 left-0 right-0 bg-white shadow-lg border-b border-gray-100 md:hidden z-50">
          <div className="max-w-7xl mx-auto px-4 lg:px-8">
            <Menu
              mode="vertical"
              selectedKeys={
                location.pathname.startsWith("/courses") ? ["/courses"] : [location.pathname]
              }
              items={getMenuItems()}
              className="border-none py-2"
            />
            {/* Mobile Login/Register */}
            {!currentUser && (
              <div className="flex flex-col space-y-2 p-4 border-t border-gray-100">
                <Button
                  type="default"
                  onClick={() => navigate("/login")}
                  className="w-full"
                >
                  Đăng nhập
                </Button>
                <Button
                  type="primary"
                  onClick={() => navigate("/register")}
                  className="w-full"
                >
                  Đăng ký
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </AntHeader>
  );
};

export default Header;
