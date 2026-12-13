import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Typography, 
  Spin, 
  Button, 
  Layout, 
  Row, 
  Col, 
  Card, 
  Tag, 
  Divider,
  Breadcrumb,
  message
} from "antd";
import { 
  ArrowLeftOutlined, 
  CalendarOutlined, 
  EyeOutlined, 
  ShareAltOutlined,
  HomeOutlined,
  FileTextOutlined
} from "@ant-design/icons";
import { getNewsBySlug } from "../../../api/news";

const { Title, Paragraph, Text } = Typography;
const { Content } = Layout;

const NewsDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messageApi, contextMessage] = message.useMessage();

  const fetchNewsDetail = async () => {
    try {
      setLoading(true);
      console.log("Fetching news detail for slug:", slug);
      const response = await getNewsBySlug(slug);
      console.log("API response:", response);
      
      if (response.data && response.status === 'OK') {
        setNews(response.data);
        console.log("News data set:", response.data);
      } else {
        console.error("API returned error:", response.data);
        messageApi.error("Không tìm thấy tin tức này");
        navigate('/news');
      }
    } catch (error) {
      console.error("Error fetching news detail:", error);
      messageApi.error("Lỗi khi tải tin tức");
      navigate('/news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) {
      fetchNewsDetail();
    }
  }, [slug]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Share function
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: news?.title,
        text: news?.summary,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      messageApi.success("Đã sao chép link!");
    }
  };

  if (loading) {
    return (
      <Layout className="bg-gray-50 min-h-screen">
        <div className="flex justify-center items-center min-h-screen">
          <Spin size="large" />
        </div>
      </Layout>
    );
  }

  if (!news) {
    return (
      <Layout className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8 pb-32">
          <div className="text-center">
            <Title level={2}>Không tìm thấy tin tức</Title>
            <Button type="primary" onClick={() => navigate('/news')}>
              Quay lại trang tin tức
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout className="bg-gray-50 min-h-screen">
      {contextMessage}
      <Content>
        <div className="container mx-auto px-4 max-w-4xl !py-8 pb-32">
          
          {/* Back Button */}
          <div className="mb-6">
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/news')}
              className="mb-4"
            >
              Quay lại
            </Button>
          </div>

          {/* Main Content */}
          <Card className="card-modern">
            {/* Article Header */}
            <div className="mb-8">
              {/* Status Tags */}
              <div className="mb-4">
                <Tag color="red" className="text-sm font-semibold">
                  Tin tức
                </Tag>
              </div>

              {/* Title */}
              <Title level={1} className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                {news.title}
              </Title>

              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-4 mb-6 text-gray-600">
                <span className="flex items-center gap-2">
                  <CalendarOutlined />
                  <Text>{formatDate(news.createdAt)}</Text>
                </span>
                {/* <span className="flex items-center gap-2">
                  <EyeOutlined />
                  <Text>1.2k lượt xem</Text>
                </span> */}
                <Link 
                  type="link" 
                  icon={<ShareAltOutlined />} 
                  onClick={handleShare}
                  className="p-0"
                >
                  Chia sẻ
                </Link>
              </div>

              {/* Summary */}
              {news.summary && (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                  <Text className="text-lg text-gray-700 font-medium">
                    {news.summary}
                  </Text>
                </div>
              )}
            </div>

            {/* Featured Image */}
            {news.thumbnail_url && (
              <div className="mb-8">
                <img
                  src={news.thumbnail_url}
                  alt={news.title}
                  className="w-full h-96 object-cover rounded-lg shadow-md"
                />
              </div>
            )}

            <Divider />

            {/* Article Content */}
            <div className="prose prose-lg max-w-none">
              <div 
                className="text-gray-700 leading-relaxed"
                style={{ 
                  fontSize: '16px', 
                  lineHeight: '1.8',
                  whiteSpace: 'pre-wrap'
                }}
                dangerouslySetInnerHTML={{ 
                  __html: news.content?.replace(/\n/g, '<br/>') || 'Nội dung đang được cập nhật...' 
                }}
              />
            </div>
          </Card>
        </div>
      </Content>
    </Layout>
  );
};

export default NewsDetailPage;
