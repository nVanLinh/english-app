import React, { useEffect, useState } from "react";
import { Typography, Spin, Empty, Row, Col, Pagination, Layout, Card, Tag, Button } from "antd";
import { CalendarOutlined, EyeOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getPublishedNews } from "../../../api/news";

const { Title, Paragraph, Text } = Typography;
const { Content } = Layout;

const NewsPage = () => {
  const navigate = useNavigate();
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(9);
  const [total, setTotal] = useState(0);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const res = await getPublishedNews({ page: currentPage, limit: pageSize });
      setNewsList(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
    } catch (error) {
      console.error("Error fetching news:", error);
      setNewsList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [currentPage]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Truncate text
  const truncateText = (text, maxLength = 150) => {
    if (!text) return "";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  // Create slug from title
  const createSlug = (title) => {
    if (!title) return "";
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-") // Replace multiple hyphens with single
      .trim();
  };

  // Handle news click
  const handleNewsClick = (news) => {
    try {
      console.log("News clicked:", news);
      if (!news || !news.title) {
        console.error("Invalid news data:", news);
        return;
      }
      
      const slug = news.slug || createSlug(news.title);
      console.log("Generated slug:", slug);
      console.log("Navigating to:", `/news/${slug}`);
      
      if (!slug) {
        console.error("Could not generate slug from title:", news.title);
        return;
      }
      
      // Test navigation
      console.log("About to navigate...");
      navigate(`/news/${slug}`);
      console.log("Navigation called");
    } catch (error) {
      console.error("Error in handleNewsClick:", error);
    }
  };

  // Test function
  const testNavigation = () => {
    console.log("Testing navigation...");
    navigate('/news/test-slug');
  };

  return (
    <Layout className="bg-gray-50 min-h-screen">
      <Content>
        {/* Page Header */}
        <div className="page-header">
          <div className="container mx-auto px-4">
            <h1>Tin tức & Sự kiện</h1>
            <p>Cập nhật những tin tức mới nhất về giáo dục, công nghệ và các sự kiện đặc biệt</p>
          </div>
        </div>

        <div className="container mx-auto px-4 !pb-32">

          {loading ? (
            <div className="flex justify-center py-20">
              <Spin size="large" />
            </div>
          ) : newsList.length === 0 ? (
            <div className="text-center py-20">
              <Empty 
                description="Chưa có tin tức nào" 
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </div>
          ) : (
            <>
              {/* Featured News Section - Only show on first page */}
              {currentPage === 1 && newsList.length > 0 && (
                <div className="mb-12">
                  <Row gutter={[24, 24]}>
                    {/* Main Featured Article */}
                    <Col xs={24} lg={16}>
                      <Card
                        className="h-full shadow-lg hover:shadow-xl transition-shadow duration-300"
                        bodyStyle={{ padding: 0 }}
                        cover={
                          <div className="relative overflow-hidden">
                            <img
                              alt={newsList[0].title}
                              src={newsList[0].thumbnail_url || newsList[0].image || "/api/placeholder/800/400"}
                              className="w-full h-80 object-cover hover:scale-105 transition-transform duration-300"
                            />
                            {/* <div className="absolute top-4 left-4">
                              <Tag color="red" className="text-sm font-semibold">
                                Nổi bật
                              </Tag>
                            </div> */}
                          </div>
                        }
                      >
                        <div className="p-6">
                          <div className="flex items-center gap-4 mb-3 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <CalendarOutlined />
                              {formatDate(newsList[0].createdAt)}
                            </span>
                            {/* <span className="flex items-center gap-1">
                              <EyeOutlined />
                              1.2k lượt xem
                            </span> */}
                          </div>
                          <Title onClick={() => handleNewsClick(newsList[0])} level={2} className="mb-4 text-gray-800 hover:text-blue-600 cursor-pointer">
                            {newsList[0].title}
                          </Title>
                          <Paragraph className="text-gray-600 text-base leading-relaxed mb-4">
                            {truncateText(newsList[0].summary || newsList[0].content, 200)}
                          </Paragraph>
                          <Button 
                            type="primary" 
                            size="large"
                            className="bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700"
                            onClick={() => handleNewsClick(newsList[0])}
                          >
                            Đọc thêm <ArrowRightOutlined />
                          </Button>
                        </div>
                      </Card>
                    </Col>

                    {/* Side Articles */}
                    <Col xs={24} lg={8}>
                      <div className="space-y-6">
                        <Title level={4} className="text-gray-800 mb-4">Tin mới nhất</Title>
                        {newsList.slice(1, 4).map((news, index) => (
                          <Card
                            key={news.id}
                            className="shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                            bodyStyle={{ padding: "16px" }}
                            onClick={() => handleNewsClick(news)}
                          >
                            <div className="flex gap-4">
                              <img
                                alt={news.title}
                                src={news.thumbnail_url || news.image || "/api/placeholder/120/80"}
                                className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  {/* <Tag color="blue" size="small">
                                    #{index + 2}
                                  </Tag> */}
                                  <Text type="secondary" className="text-xs">
                                    {formatDate(news.created_at)}
                                  </Text>
                                </div>
                                <Title 
                                  level={5} 
                                  className="text-gray-800 hover:text-blue-600 mb-2 line-clamp-2"
                                  style={{ fontSize: "14px", lineHeight: "1.4" }}
                                >
                                  {news.title}
                                </Title>
                                <Text type="secondary" className="text-xs line-clamp-2">
                                  {truncateText(news.summary || news.content, 80)}
                                </Text>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </Col>
                  </Row>
                </div>
              )}

              {/* All News Grid */}
              <div className="mb-8">
                <Title level={3} className="text-gray-800 mb-6">
                  {currentPage === 1 ? "Tin tức khác" : "Tất cả tin tức"}
                </Title>
                <Row gutter={[24, 24]}>
                  {(currentPage === 1 ? newsList.slice(4) : newsList).map((news) => (
                    <Col xs={24} sm={12} lg={8} key={news.id}>
                      <Card
                        className="h-full shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer group"
                        bodyStyle={{ padding: 0 }}
                        onClick={() => handleNewsClick(news)}
                        cover={
                          <div className="relative overflow-hidden">
                            <img
                              alt={news.title}
                              src={news.thumbnail_url || news.image || "/api/placeholder/400/250"}
                              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />
                          </div>
                        }
                      >
                        <div className="p-5">
                          <div className="flex items-center gap-3 mb-3 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <CalendarOutlined />
                              {formatDate(news.created_at)}
                            </span>
                          </div>
                          <Title 
                            level={4} 
                            className="text-gray-800 hover:text-blue-600 mb-3 line-clamp-2"
                            style={{ fontSize: "16px", lineHeight: "1.4" }}
                          >
                            {news.title}
                          </Title>
                          <Paragraph className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                            {truncateText(news.summary || news.content, 120)}
                          </Paragraph>
                          <Button 
                            type="link" 
                            className="p-0 h-auto text-blue-600 hover:text-blue-700 font-medium"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNewsClick(news);
                            }}
                          >
                            Đọc thêm <ArrowRightOutlined className="ml-1" />
                          </Button>
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>

              {/* Pagination */}
              {total > pageSize && (
                <div className="flex justify-center mt-12">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={total}
                    onChange={(page) => setCurrentPage(page)}
                    showSizeChanger={false}
                    showQuickJumper
                    showTotal={(total, range) => 
                      `${range[0]}-${range[1]} của ${total} tin tức`
                    }
                    className="custom-pagination"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </Content>
    </Layout>
  );
};

export default NewsPage;
