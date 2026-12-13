import React, { useState, useEffect } from "react";
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Avatar, 
  Row, 
  Col, 
  Typography, 
  Divider, 
  Statistic,
  Upload,
  message,
  Layout,
  Tag
} from "antd";
import { 
  UserOutlined, 
  EditOutlined, 
  CameraOutlined,
  BookOutlined,
  TrophyOutlined,
  ClockCircleOutlined
} from "@ant-design/icons";
import { updateUser } from "../../../api/user";
import { useNavigate } from "react-router-dom";
import { getLevelDisplayName, getLevelTagColor } from "../../../utils/levelUtils";

const { Title, Text } = Typography;
const { Content } = Layout;

const ProfilePage = () => {
  const navigate = useNavigate()
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [messageProfile, contextHolder] = message.useMessage();
  

  const onFinish = async (values) => {
    setLoading(true);
    try {

      console.log("Updated values:", values);
      
      // Kiểm tra xem có thay đổi gì không
      const hasChanges = 
        values.fullname !== storedUser.fullname ||
        values.username !== storedUser.username ||
        values.email !== storedUser.email ||
        (values.phone || null) !== (storedUser.phone || null);

      if (!hasChanges) {
        messageProfile.info("Không có thay đổi nào để cập nhật!");
        setLoading(false);
        return;
      }
      
      // Chuẩn bị dữ liệu để gửi API
      const updateData = {
        id: storedUser.id,
        fullname: values.fullname,
        username: values.username,
        email: values.email,
        phone: values.phone || null
      };

      // Gọi API update user
      const response = await updateUser(updateData);
      
      if (response) {
        // Cập nhật thông tin user trong localStorage
        const updatedUser = {
          ...storedUser,
          fullname: values.fullname,
          username: values.username,
          email: values.email,
          phone: values.phone
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        messageProfile.success("Cập nhật thông tin thành công!");
        
        // Reload trang để hiển thị thông tin mới
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        messageProfile.error("Cập nhật thông tin thất bại!");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      
      // Xử lý các loại lỗi khác nhau
      if (error.response?.status === 400) {
        messageProfile.error("Dữ liệu không hợp lệ!");
      } else if (error.response?.status === 401) {
        messageProfile.error("Phiên đăng nhập đã hết hạn!");
      } else if (error.response?.status === 409) {
        messageProfile.error("Email hoặc username đã tồn tại!");
      } else {
        messageProfile.error("Cập nhật thông tin thất bại!");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (storedUser) {
      form.setFieldsValue({
        fullname: storedUser.fullname,
        username: storedUser.username,
        email: storedUser.email,
        phone: storedUser.phone
      });
    }
  }, [storedUser, form]);

  return (
    <Layout className="bg-gray-50 min-h-screen">
      {contextHolder}
      <Content>
        {/* Page Header */}
        <div className="page-header">
          <div className="container mx-auto px-4">
            <h1>Hồ sơ cá nhân</h1>
            <p>Quản lý thông tin cá nhân và theo dõi tiến độ học tập</p>
          </div>
        </div>

        <div className="container mx-auto px-4 !pb-32">
          <Row gutter={[24, 24]} style={{ alignItems: 'stretch' }}>
            {/* Profile Info */}
            <Col xs={24} lg={8}>
              <Card className="card-modern text-center p-8 pb-14" style={{ height: '100%' }}>
                <div className="relative inline-block mb-6">
                  <Avatar 
                    size={120} 
                    icon={<UserOutlined />}
                    className="border-4 border-white shadow-lg"
                  />
                </div>
                
                <Title level={3} className="mb-2 text-gray-900">
                  {storedUser?.fullname || storedUser?.username || "Người dùng"}
                </Title>
                <Text className="text-gray-600 mb-2 block">
                  {storedUser?.email || "Chưa cập nhật email"}
                </Text>
                {storedUser?.phone && (
                  <Text className="text-gray-600 mb-2 block">
                    {storedUser.phone}
                  </Text>
                )}
                {storedUser?.level && (
                  <div className="mb-6">
                    {/* <Text className="text-gray-600 mb-2 block">Trình độ:</Text> */}
                    <Tag 
                      color={getLevelTagColor(storedUser.level)}
                      className="font-semibold text-base px-3 py-1"
                    >
                      {getLevelDisplayName(storedUser.level)}
                    </Tag>
                  </div>
                )}

                {/* <Divider /> */}

                {/* Stats */}
                {/* <Row gutter={[16, 16]} className="text-center">
                  <Col span={8}>
                    <Statistic
                      title="Khóa học"
                      value={3}
                      prefix={<BookOutlined />}
                      valueStyle={{ color: '#3b82f6', fontSize: '20px' }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Chứng chỉ"
                      value={1}
                      prefix={<TrophyOutlined />}
                      valueStyle={{ color: '#f59e0b', fontSize: '20px' }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Giờ học"
                      value={45}
                      prefix={<ClockCircleOutlined />}
                      valueStyle={{ color: '#10b981', fontSize: '20px' }}
                    />
                  </Col>
                </Row> */}
              </Card>
            </Col>

            {/* Edit Form */}
            <Col xs={24} lg={16}>
              <Card 
                title={
                  <div className="flex items-center">
                    <EditOutlined className="mr-2 text-blue-500" />
                    <span>Chỉnh sửa thông tin</span>
                  </div>
                }
                className="card-modern"
                style={{ height: '100%' }}
                bodyStyle={{ height: '100%' }}
              >
                <Form
                  layout="vertical"
                  form={form}
                  onFinish={onFinish}
                  size="large"
                >
                  <Row gutter={[16, 0]}>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="Họ và tên"
                        name="fullname"
                        rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
                      >
                        <Input placeholder="Nhập họ và tên" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="Tên tài khoản"
                        name="username"
                        rules={[{ required: true, message: 'Vui lòng nhập tên tài khoản!' }]}
                      >
                        <Input placeholder="Nhập tên tài khoản" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: 'Vui lòng nhập email!' },
                      { type: 'email', message: 'Email không hợp lệ!' }
                    ]}
                  >
                    <Input placeholder="Nhập email" />
                  </Form.Item>

                  <Form.Item
                    label="Số điện thoại"
                    name="phone"
                    rules={[
                      { 
                        pattern: /^[0-9+\-\s()]+$/, 
                        message: 'Số điện thoại không hợp lệ!' 
                      }
                    ]}
                  >
                    <Input placeholder="Nhập số điện thoại" />
                  </Form.Item>

                  <Divider />

                  <div className="flex gap-4 justify-end" style={{ marginTop: '45px' }}>
                  <Button
                  danger
                  ghost
                      type="primary" 
                      size="large"
                      onClick={()=> navigate(-1)}
                    >
                      Hủy
                    </Button>
                    <Button 
                      size="large"
                      className="btn-secondary"
                      onClick={() => {
                        const currentValues = form.getFieldsValue();
                        const originalValues = {
                          fullname: storedUser.fullname,
                          username: storedUser.username,
                          email: storedUser.email,
                          phone: storedUser.phone
                        };
                        
                        // Kiểm tra xem có thay đổi gì không
                        const hasChanges = 
                          currentValues.fullname !== originalValues.fullname ||
                          currentValues.username !== originalValues.username ||
                          currentValues.email !== originalValues.email ||
                          (currentValues.phone || null) !== (originalValues.phone || null);
                        
                        if (!hasChanges) {
                          messageProfile.info("Không có thay đổi nào để khôi phục!");
                          return;
                        }
                        
                        // Reset form về giá trị ban đầu
                        form.setFieldsValue(originalValues);
                        messageProfile.success("Đã khôi phục về giá trị ban đầu!");
                      }}
                    >
                      Khôi phục
                    </Button>
                    <Button 
                      type="primary" 
                      htmlType="submit"
                      size="large"
                      loading={loading}
                      className="btn-primary"
                    >
                      Cập nhật thông tin
                    </Button>
                  </div>
                </Form>
              </Card>
            </Col>
          </Row>
        </div>
      </Content>
    </Layout>
  );
};

export default ProfilePage;

