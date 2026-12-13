import React from "react";
import { Layout, Row, Col, Typography, Space } from "antd";
import { Link, useLocation } from "react-router-dom";
import {
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined,
} from "@ant-design/icons";

const { Footer: AntFooter } = Layout;
const { Title, Text } = Typography;

const Footer = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === "/login";
  const isRegisterPage = location.pathname === "/register";
  const isForgotPasswordPage = location.pathname === "/forgot-password";
  const isChangePassword = location.pathname === "/change-password";
  const isAdmin = location.pathname.startsWith("/admin");
  const isLessonPage = location.pathname.endsWith("/lesson");

  if (isLoginPage || isRegisterPage || isForgotPasswordPage || isChangePassword || isLessonPage || isAdmin) {
    return null;
  }

  return (
    <AntFooter className="bg-gray-800 text-white pt-8 pb-4">
      <div className="container mx-auto px-4">
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12} md={6}>
            <Title level={4} className="!text-white !mb-4">
              English Learning
            </Title>
            <Text className="text-gray-300">
              Nền tảng học tiếng Anh trực tuyến hàng đầu Việt Nam, giúp bạn
              chinh phục tiếng Anh một cách hiệu quả và thú vị.
            </Text>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Title level={5} className="!text-white !mb-4">
              Khóa học
            </Title>
            <div className="space-y-2">
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  Tiếng Anh cơ bản
                </Text>
              </div>
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  Tiếng Anh nâng cao
                </Text>
              </div>
              {/* <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  TOEIC
                </Text>
              </div>
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  IELTS
                </Text>
              </div>
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  Business English
                </Text>
              </div> */}
            </div>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Title level={5} className="!text-white mb-4">
              Hỗ trợ
            </Title>
            <div className="space-y-2">
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  Trung tâm trợ giúp
                </Text>
              </div>
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  Liên hệ
                </Text>
              </div>
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  FAQ
                </Text>
              </div>
              <div>
                <Text className="text-gray-300 hover:text-white cursor-pointer">
                  Hướng dẫn sử dụng
                </Text>
              </div>
            </div>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Title level={5} className="!text-white mb-4">
              Theo dõi chúng tôi
            </Title>
            <Space size="large">
              <FacebookOutlined className="text-2xl text-gray-300 hover:text-white cursor-pointer" />
              <TwitterOutlined className="text-2xl text-gray-300 hover:text-white cursor-pointer" />
              <InstagramOutlined className="text-2xl text-gray-300 hover:text-white cursor-pointer" />
              <LinkedinOutlined className="text-2xl text-gray-300 hover:text-white cursor-pointer" />
            </Space>
          </Col>
        </Row>

        <div className="border-t border-gray-700 mt-8 pt-4 text-center">
          <Text className="text-gray-400">
            © 2025 English Learning. Tất cả quyền được bảo lưu.
          </Text>
        </div>
      </div>
    </AntFooter>
  );
};

export default Footer;
