import React, { useState, useEffect } from "react";
import { Card, Typography, Row, Col, Pagination, Spin, Avatar, Button } from "antd";
import useNotificationModal from "../../../hooks/useNotificationModal";
import { useNavigate, useParams } from "react-router-dom";
import { getFlashcardByVocabularySetId } from "../../../api/flashcard";

const { Title, Text } = Typography;

export default function FlashcardsByTopicPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const messageApi = useNotificationModal();

  // State
  const [flashcards, setFlashcards] = useState([]);
  const [titleVocabularySet, setTitleVocabularySet] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;


  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getFlashcardByVocabularySetId(id);
        setFlashcards(res.data || []);
        setTitleVocabularySet(res.data[0].titleVocabularySet);
      } catch (error) {
        messageApi.error("Không thể tải flashcard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const pagedWords = flashcards.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="bg-gray-50 min-h-screen pt-8 pb-10">
      <div className="container mx-auto px-4">
        <Title level={2} className="mb-8 text-center text-blue-700 font-bold">
          Flashcards: {titleVocabularySet}
        </Title>

        <div className="flex justify-center my-10">
          <Button
            type="primary"
            size="large"
            onClick={() => navigate(`/flashcards/list/${id}/review`)}
            style={{ width: 560 }}
          >
            Luyện tập flashcards
          </Button>
        </div>

        {loading ? (
          <Spin className="flex justify-center mt-10" />
        ) : (
          <Row gutter={[16, 16]} justify="center">
            <Col xs={24} md={18}>
              {pagedWords.map((word, idx) => (
                <Card
                  key={word.id}
                  className="shadow-md rounded-xl mb-6"
                  bodyStyle={{ padding: 24 }}
                >
                  <div className="flex items-start gap-6">
                    {/* Cột chữ */}
                    <div className="flex-1">
                      <div className="flex items-center">
                        <Title level={3} className="mb-0 font-bold">
                          {word.word}{" "}
                          <span className="text-gray-500">({word.word_type}) {word.phonetic} </span>
                        </Title>
                      </div>

                      <Text strong className="block text-[16px]">Định nghĩa:</Text>
                      <Text className="block mb-2 text-[16px]">{word.definition}</Text>

                      {word.example_sentence && (
                        <>
                          <Text strong className="block mb-1 text-[16px]">Ví dụ:</Text>
                          <ul className="flex items-start mb-2 ml-4 gap-3">
                            <Avatar size={6} shape="circle" className="bg-gray-800 mt-2" />
                            <li>
                              <Text className="text-[16px]">{word.example_sentence}</Text>
                              {word.example_translation && (
                                <>
                                  <br />
                                  <Text type="secondary">
                                    ({word.example_translation})
                                  </Text>
                                </>
                              )}
                            </li>
                          </ul>
                        </>
                      )}
                    </div>

                    {/* Cột ảnh */}
                    {word.image_url && (
                      <div className="w-48 flex-shrink-0">
                        <img
                          src={word.image_url}
                          alt={word.word}
                          className="w-full rounded-md object-cover"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              ))}
              <div className="flex justify-center mt-8">
                <Pagination
                  current={page}
                  pageSize={PAGE_SIZE}
                  total={flashcards.length}
                  onChange={setPage}
                  showSizeChanger={false}
                />
              </div>
            </Col>
          </Row>
        )}
      </div>
      <messageApi.NotificationModalComponent />
    </div>
  );
}
