import React, { useState, useEffect } from "react";
import { Card, Typography, Button, Spin, message, Alert, Space, Progress, Tabs, Input } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { getFlashcardByVocabularySetId } from "../../../api/flashcard";
import { updateFlashcardProgress, getFlashcardProgressByVocabularySet } from "../../../api/flashcardProgress";
import { LeftOutlined, ReloadOutlined, RightOutlined, CheckOutlined, CloseOutlined, EditOutlined, SortAscendingOutlined } from "@ant-design/icons";
import Fireworks from "react-canvas-confetti/dist/presets/fireworks";

const { Title, Text } = Typography;

export default function FlashcardPracticePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [flashcards, setFlashcards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [viewedFlashcards, setViewedFlashcards] = useState(new Set());
  const [flashcardProgress, setFlashcardProgress] = useState({});
  const [activeTab, setActiveTab] = useState("flip");
  
  // States for typing practice
  const [typingInput, setTypingInput] = useState("");
  const [typingCurrent, setTypingCurrent] = useState(0);
  const [showTypingResult, setShowTypingResult] = useState(null);
  
  // States for word ordering
  const [wordOrderCurrent, setWordOrderCurrent] = useState(0);
  const [shuffledWords, setShuffledWords] = useState([]);
  const [userOrder, setUserOrder] = useState([]);
  const [showOrderResult, setShowOrderResult] = useState(null);
  const [messageApi, contextMessageApi] = message.useMessage(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [flashcardsRes, progressRes] = await Promise.all([
          getFlashcardByVocabularySetId(id),
          getFlashcardProgressByVocabularySet(id)
        ]);
        
        setFlashcards(flashcardsRes.data || []);
        setFlashcardProgress(progressRes.data || {});
      } catch (error) {
        messageApi.error({
          content: "Không thể tải flashcard",
          style: {
            marginTop: '8vh',
          }
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleNext = () => {
    setFlipped(false);
    setCurrent((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setCurrent((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const handleAnswer = async (isCorrect) => {
    try {
      const flashcardId = flashcards[current].id;
      const res = await updateFlashcardProgress(flashcardId, isCorrect);
      
      if (res.success) {
        if (isCorrect) {
          messageApi.success({
            content: "🎉 Tuyệt vời! Bạn đã thuộc từ này!",
            duration: 2,
            style: {
              marginTop: '8vh',
            }
          });
        } else {
          messageApi.warning({
            content: "💪 Không sao, hãy tiếp tục luyện tập!",
            duration: 2,
            style: {
              marginTop: '8vh',
            }
          });
        }
        
        // Đánh dấu từ hiện tại đã được xem
        setViewedFlashcards(prev => new Set([...prev, flashcardId]));
        
        // Kiểm tra xem đã xem hết tất cả từ chưa
        const newViewedSet = new Set([...viewedFlashcards, flashcardId]);
        if (newViewedSet.size >= flashcards.length) {
          // Đã xem hết tất cả từ, chuyển về trang flashcards
          messageApi.success({
            content: "Chúc mừng! Bạn đã xem hết tất cả từ vựng!",
            style: {
              marginTop: '8vh',
            }
          });
          setTimeout(() => {
            navigate('/flashcards');
          }, 1500);
          return;
        }
        
        // Chuyển luôn sang từ tiếp theo
        handleNext();
      } else {
        messageApi.error({
          content: "Lỗi khi cập nhật tiến độ học tập",
          style: {
            marginTop: '8vh',
          }
        });
      }
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi cập nhật tiến độ học tập",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  // Hàm xử lý cho tab luyện gõ từ
  const handleTypingSubmit = async () => {
    const currentWord = flashcards[typingCurrent];
    const isCorrect = typingInput.toLowerCase().trim() === currentWord.word.toLowerCase().trim();

    try {
      await updateFlashcardProgress(currentWord.id, isCorrect);
      // Hiển thị kết quả trực quan
      setShowTypingResult({ isCorrect, correctAnswer: currentWord.word });
      
      // Hiển thị đáp án đúng trong input
      if (isCorrect) {
        setTypingInput(currentWord.word);
        messageApi.success({
          content: "🎉 Chính xác! Bạn trả lời đúng rồi!",
          duration: 2,
          style: {
            marginTop: '8vh',
          }
        });
      } else {
        setTypingInput(currentWord.word);
        messageApi.error({
          content: `❌ Không đúng! Đáp án đúng là: "${currentWord.word}"`,
          duration: 3,
          style: {
            marginTop: '8vh',
          }
        });
      }
      
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi cập nhật tiến độ học tập",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  // Hàm xử lý cho tab sắp xếp từ
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const handleWordOrderSubmit = async () => {
    const currentWord = flashcards[wordOrderCurrent];
    const correctOrder = currentWord.word.toLowerCase().trim();
    const userOrderStr = userOrder.join('').toLowerCase().trim();
    const isCorrect = userOrderStr === correctOrder;

    try {
      await updateFlashcardProgress(currentWord.id, isCorrect);
      
      // Hiển thị kết quả trực quan
      setShowOrderResult({ isCorrect, correctAnswer: currentWord.word });
      
      // Hiển thị đáp án đúng trong khu vực từ đã sắp xếp
      setUserOrder(currentWord.word.split(''));
      setShuffledWords([]);
      
      if (isCorrect) {
        messageApi.success({
          content: "🎉 Chính xác! Tuyệt vời!",
          duration: 2,
          style: {
            marginTop: '8vh',
          }
        });
      } else {
        messageApi.error({
          content: `❌ Không đúng! Đáp án đúng là: "${currentWord.word}"`,
          duration: 3,
          style: {
            marginTop: '8vh',
          }
        });
      }
      
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi cập nhật tiến độ học tập",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const handleLetterClick = (letter, index) => {
    setUserOrder(prev => [...prev, letter]);
    setShuffledWords(prev => prev.filter((_, i) => i !== index));
  };

  const handleUserLetterClick = (index) => {
    const letter = userOrder[index];
    setUserOrder(prev => prev.filter((_, i) => i !== index));
    setShuffledWords(prev => [...prev, letter]);
  };

  // Hàm reset cho tab luyện gõ từ
  const handleTypingReset = () => {
    setTypingInput("");
    setShowTypingResult(null);
  };

  // Hàm reset cho tab sắp xếp từ
  const handleOrderReset = () => {
    const currentWord = flashcards[wordOrderCurrent];
    setShuffledWords(shuffleArray(currentWord.word.split('')));
    setUserOrder([]);
    setShowOrderResult(null);
  };

  // Khởi tạo shuffled words khi chuyển sang tab sắp xếp
  useEffect(() => {
    if (activeTab === "order" && flashcards.length > 0) {
      const currentWord = flashcards[wordOrderCurrent];
      setShuffledWords(shuffleArray(currentWord.word.split('')));
      setUserOrder([]);
    }
  }, [activeTab, wordOrderCurrent, flashcards]);

  if (loading) return <Spin className="flex justify-center mt-10" />;

  if (!flashcards.length) {
    return <Text className="block text-center mt-10">Không có flashcard nào</Text>;
  }

  const word = flashcards[current];
  const currentProgress = flashcardProgress[word?.id];
  const isNotLearned = currentProgress?.status === 'learning';

  // Render tab Lật thẻ
  const renderFlipTab = () => (
    <div>
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <Text strong>Tiến độ: {viewedFlashcards.size}/{flashcards.length} từ đã xem</Text>
          <Text type="secondary">{Math.round((viewedFlashcards.size / flashcards.length) * 100)}%</Text>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
            style={{ width: `${(viewedFlashcards.size / flashcards.length) * 100}%` }}
          ></div>
        </div>
        
        {/* Thống kê từ chưa nhớ */}
        <div className="mt-3 flex justify-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <Text className="text-sm">
              Từ chưa nhớ: {Object.values(flashcardProgress).filter(p => p.status === 'learning').length}
            </Text>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <Text className="text-sm">
              Từ đã nhớ: {Object.values(flashcardProgress).filter(p => p.status === 'learned').length}
            </Text>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Alert
          message="Chú ý: bạn nên học tối đa 20 từ mới một ngày. Đây là lượng từ phù hợp để bạn có thể học hiệu quả."
          type="warning"
          className="my-6 w-[700px] text-center text-[16px]"
        />
      </div>

      {/* Flashcard */}
      <div className="flex justify-center">
        <div
          style={{
            perspective: "1000px",
            width: "700px",
            height: "300px",
            cursor: "pointer",
          }}
          onClick={() => {
            setFlipped(!flipped);
            // Đánh dấu từ hiện tại đã được xem khi lật thẻ
            if (!flipped) {
              const flashcardId = flashcards[current].id;
              setViewedFlashcards(prev => new Set([...prev, flashcardId]));
            }
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              transition: "transform 0.6s",
              transformStyle: "preserve-3d",
              transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            }}
          >
            {/* Front */}
            <div
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                backfaceVisibility: "hidden",
                background: isNotLearned ? "#fef2f2" : "#fff",
                border: isNotLearned ? "2px solid #ef4444" : "none",
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
              }}
            >
              <Title level={3} style={{ color: isNotLearned ? "#dc2626" : "#000" }}>
                {word.word}
              </Title>
              <Text type="secondary">
                {word.word_type} {word.phonetic}
              </Text>
              {isNotLearned && (
                <div style={{ 
                  marginTop: "10px", 
                  padding: "4px 8px", 
                  backgroundColor: "#ef4444", 
                  color: "white", 
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontWeight: "bold"
                }}>
                  CHƯA NHỚ
                </div>
              )}
            </div>

            {/* Back */}
            <div
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                backfaceVisibility: "hidden",
                background: isNotLearned ? "#fef2f2" : "#fafafa",
                border: isNotLearned ? "2px solid #ef4444" : "none",
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px",
                transform: "rotateY(180deg)",
              }}
            >
              <div style={{ flex: 1, paddingRight: "16px", textAlign: "left" }}>
                <Text strong>Định nghĩa:</Text>
                <p>{word.definition}</p>
                {word.example_sentence && (
                  <div className="mt-5">
                    <Text strong>Ví dụ:</Text>
                    <p>
                      {word.example_sentence} <br />
                      <Text type="secondary">({word.example_translation})</Text>
                    </p>
                  </div>
                )}
              </div>
              {/* Image side */}
              {word.image_url && (
                <div style={{ flex: "0 0 40%", textAlign: "center" }}>
                  <img
                    src={word.image_url}
                    alt="illustration"
                    style={{
                      maxWidth: "100%",
                      maxHeight: "200px",
                      borderRadius: "8px",
                      objectFit: "cover",
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Nút đánh giá */}
      {flipped && (
        <div className="flex justify-center gap-4 mt-6">
          <Button 
            type="primary" 
            danger 
            size="large"
            icon={<CloseOutlined />}
            onClick={() => handleAnswer(false)}
            className="px-8 py-2"
          >
            Chưa thuộc
          </Button>
          <Button 
            type="primary" 
            size="large"
            icon={<CheckOutlined />}
            onClick={() => handleAnswer(true)}
            className="px-8 py-2"
          >
            Đã thuộc
          </Button>
        </div>
      )}

      {/* Nút điều hướng */}
      <div className="flex justify-center gap-4 mt-6">
        <Button onClick={handlePrev}><LeftOutlined /> Từ trước đó</Button>
        <Button type="default" onClick={handleNext}>
          Từ tiếp theo <RightOutlined />
        </Button>
      </div>
    </div>
  );

  // Render tab Luyện gõ từ
  const renderTypingTab = () => {
    const currentWord = flashcards[typingCurrent];
    const currentProgress = flashcardProgress[currentWord?.id];
    const isNotLearned = currentProgress?.status === 'learning';
    
    return (
      <div>
        <div>
          <div className="flex justify-between items-center mb-2">
            <Text strong>Tiến độ: {typingCurrent + 1}/{flashcards.length}</Text>
            <Text type="secondary">{Math.round(((typingCurrent + 1) / flashcards.length) * 100)}%</Text>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-green-600 h-2.5 rounded-full transition-all duration-300" 
              style={{ width: `${((typingCurrent + 1) / flashcards.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex justify-center">
          <Alert
            message="Gõ từ tiếng Anh dựa trên định nghĩa và ví dụ được cho"
            type="info"
            className="my-6 w-[700px] text-center text-[16px]"
          />
        </div>

        {/* Card hiển thị định nghĩa */}
        <div className="flex justify-center">
          <Card
            style={{
              width: "700px",
              minHeight: "150px",
              background: isNotLearned ? "#fef2f2" : "#fff",
              border: isNotLearned ? "2px solid #ef4444" : "1px solid #d9d9d9",
            }}
            bodyStyle={{ padding: "20px" }}
          >
            <div className="text-center">
              <Title level={3} style={{ color: isNotLearned ? "#dc2626" : "#000", marginBottom: "20px" }}>
                Định nghĩa:
              </Title>
              <Text style={{ fontSize: "18px", lineHeight: "1.6" }}>
                {currentWord.definition}
              </Text>
            </div>
          </Card>
        </div>

        {/* Input gõ từ */}
        <div className="flex justify-center mt-6">
          <div style={{ width: "400px" }}>
            <Input
              size="large"
              placeholder="Gõ từ tiếng Anh..."
              value={typingInput}
              onChange={(e) => setTypingInput(e.target.value)}
              onPressEnter={handleTypingSubmit}
              style={{ 
                fontSize: "18px", 
                textAlign: "center",
                borderColor: showTypingResult?.isCorrect === true ? "#52c41a" : 
                           showTypingResult?.isCorrect === false ? "#ff4d4f" : undefined,
                backgroundColor: showTypingResult?.isCorrect === true ? "#f6ffed" : 
                               showTypingResult?.isCorrect === false ? "#fff2f0" : undefined
              }}
              disabled={showTypingResult !== null}
            />
            <Button
              type="primary"
              size="large"
              onClick={handleTypingSubmit}
              disabled={!typingInput.trim() || showTypingResult !== null}
              className="w-full mt-4"
            >
              Kiểm tra
            </Button>
            
            {/* Nút làm lại và từ tiếp theo khi có kết quả */}
            {showTypingResult && (
              <div className="flex gap-2 mt-2">
                <Button 
                  type="default" 
                  onClick={handleTypingReset}
                  className="flex-1"
                >
                  Làm lại từ này
                </Button>
                <Button 
                  type="primary"
                  onClick={() => {
                    setShowTypingResult(null);
                    setTypingInput("");
                    setTypingCurrent(prev => (prev + 1) % flashcards.length);
                  }}
                  className="flex-1"
                >
                  Từ tiếp theo
                </Button>
              </div>
            )}
          </div>
        </div>


        {/* Nút điều hướng */}
        <div className="flex justify-center gap-4 mt-6">
          <Button 
            onClick={() => {
              setTypingCurrent(prev => (prev - 1 + flashcards.length) % flashcards.length);
              setShowTypingResult(null);
              setTypingInput("");
            }}
          >
            <LeftOutlined /> Từ trước đó
          </Button>
          <Button 
            type="default" 
            onClick={() => {
              setTypingCurrent(prev => (prev + 1) % flashcards.length);
              setShowTypingResult(null);
              setTypingInput("");
            }}
          >
            Từ tiếp theo <RightOutlined />
          </Button>
        </div>
      </div>
    );
  };

  // Render tab Sắp xếp lại từ
  const renderOrderTab = () => {
    const currentWord = flashcards[wordOrderCurrent];
    const currentProgress = flashcardProgress[currentWord?.id];
    const isNotLearned = currentProgress?.status === 'learning';
    
    return (
      <div>
        <div >
          <div className="flex justify-between items-center mb-2">
            <Text strong>Tiến độ: {wordOrderCurrent + 1}/{flashcards.length}</Text>
            <Text type="secondary">{Math.round(((wordOrderCurrent + 1) / flashcards.length) * 100)}%</Text>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-purple-600 h-2.5 rounded-full transition-all duration-300" 
              style={{ width: `${((wordOrderCurrent + 1) / flashcards.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex justify-center">
          <Alert
            message="Sắp xếp lại các chữ cái để tạo thành từ tiếng Anh đúng"
            type="info"
            className="my-6 w-[700px] text-center text-[16px]"
          />
        </div>

        {/* Card hiển thị định nghĩa */}
        <div className="flex justify-center">
          <Card
            style={{
              width: "700px",
              minHeight: "150px",
              background: isNotLearned ? "#fef2f2" : "#fff",
              border: isNotLearned ? "2px solid #ef4444" : "1px solid #d9d9d9",
            }}
            bodyStyle={{ padding: "30px" }}
          >
            <div className="text-center">
              <Title level={3} style={{ color: isNotLearned ? "#dc2626" : "#000", marginBottom: "20px" }}>
                Định nghĩa:
              </Title>
              <Text style={{ fontSize: "18px", lineHeight: "1.6" }}>
                {currentWord.definition}
              </Text>
            </div>
          </Card>
        </div>

        {/* Hiển thị các chữ cái để sắp xếp */}
        <div className="flex justify-center mt-6">
          <div style={{ width: "600px" }}>
            {/* Khu vực từ đã sắp xếp */}
            <div className="mb-6">
              <Text strong style={{ fontSize: "16px", marginBottom: "10px", display: "block" }}>
                Từ đã sắp xếp:
              </Text>
              <div className="flex flex-wrap gap-2 justify-center min-h-[60px] p-4 border-2 border-dashed border-gray-300 rounded-lg">
                {userOrder.map((letter, index) => (
                  <Button
                    key={index}
                    size="large"
                    onClick={() => showOrderResult ? null : handleUserLetterClick(index)}
                    style={{ 
                      fontSize: "20px", 
                      fontWeight: "bold",
                      minWidth: "50px",
                      height: "50px",
                      backgroundColor: showOrderResult?.isCorrect === true ? "#52c41a" : 
                                     showOrderResult?.isCorrect === false ? "#ff4d4f" : "#1890ff",
                      color: "white",
                      border: "none",
                      cursor: showOrderResult ? "default" : "pointer",
                      opacity: showOrderResult ? 0.8 : 1
                    }}
                  >
                    {letter}
                  </Button>
                ))}
                {userOrder.length === 0 && (
                  <Text type="secondary" style={{ alignSelf: "center" }}>
                    Click vào các chữ cái bên dưới để sắp xếp
                  </Text>
                )}
              </div>
            </div>

            {/* Khu vực chữ cái có sẵn */}
            <div className="mb-6">
              <Text strong style={{ fontSize: "16px", marginBottom: "10px", display: "block" }}>
                Chữ cái có sẵn:
              </Text>
              <div className="flex flex-wrap gap-2 justify-center">
                {shuffledWords.map((letter, index) => (
                  <Button
                    key={index}
                    size="large"
                    onClick={() => handleLetterClick(letter, index)}
                    style={{ 
                      fontSize: "20px", 
                      fontWeight: "bold",
                      minWidth: "50px",
                      height: "50px"
                    }}
                  >
                    {letter}
                  </Button>
                ))}
              </div>
            </div>

            <Button
              type="primary"
              size="large"
              onClick={handleWordOrderSubmit}
              disabled={userOrder.length === 0 || showOrderResult !== null}
              className="w-full mt-4"
            >
              Kiểm tra
            </Button>
            
            {/* Nút làm lại và từ tiếp theo khi có kết quả */}
            {showOrderResult && (
              <div className="flex gap-2 mt-2">
                <Button 
                  type="default" 
                  onClick={handleOrderReset}
                  className="flex-1"
                >
                  Làm lại từ này
                </Button>
                <Button 
                  type="primary"
                  onClick={() => {
                    setShowOrderResult(null);
                    setWordOrderCurrent(prev => (prev + 1) % flashcards.length);
                    const nextWord = flashcards[(wordOrderCurrent + 1) % flashcards.length];
                    setShuffledWords(shuffleArray(nextWord.word.split('')));
                    setUserOrder([]);
                  }}
                  className="flex-1"
                >
                  Từ tiếp theo
                </Button>
              </div>
            )}
          </div>
        </div>


        {/* Nút điều hướng */}
        <div className="flex justify-center gap-4 mt-6">
          <Button 
            onClick={() => {
              setWordOrderCurrent(prev => (prev - 1 + flashcards.length) % flashcards.length);
              const prevWord = flashcards[(wordOrderCurrent - 1 + flashcards.length) % flashcards.length];
              setShuffledWords(shuffleArray(prevWord.word.split('')));
              setUserOrder([]);
              setShowOrderResult(null);
            }}
          >
            <LeftOutlined /> Từ trước đó
          </Button>
          <Button 
            type="default" 
            onClick={() => {
              setWordOrderCurrent(prev => (prev + 1) % flashcards.length);
              const nextWord = flashcards[(wordOrderCurrent + 1) % flashcards.length];
              setShuffledWords(shuffleArray(nextWord.word.split('')));
              setUserOrder([]);
              setShowOrderResult(null);
            }}
          >
            Từ tiếp theo <RightOutlined />
          </Button>
        </div>
      </div>
    );
  };

  const tabItems = [
    {
      key: "flip",
      label: (
        <span>
          <ReloadOutlined />
          Lật thẻ
        </span>
      ),
      children: renderFlipTab()
    },
    {
      key: "typing",
      label: (
        <span>
          <EditOutlined />
          Luyện gõ từ
        </span>
      ),
      children: renderTypingTab()
    },
    {
      key: "order",
      label: (
        <span>
          <SortAscendingOutlined />
          Sắp xếp lại từ
        </span>
      ),
      children: renderOrderTab()
    }
  ];

  return (
    <div className="bg-gray-50 min-h-screen pt-8 pb-10">
      {contextMessageApi}
      <div className="container mx-auto px-4">
        <Title level={2} className="mb-6 text-blue-700 font-bold text-center">
          Luyện tập: {flashcards[0]?.titleVocabularySet || "Từ vựng"}
        </Title>

        {/* Layout với tabs bên trái và nội dung bên phải */}
        <div className="flex gap-6">
          {/* Sidebar với tabs bên trái */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-md p-4 sticky top-4">
              <Title level={4} className="mb-4 text-center">Chế độ luyện tập</Title>
              
              {/* Custom tab navigation */}
              <div className="space-y-2">
                <Button
                  type={activeTab === "flip" ? "primary" : "default"}
                  block
                  size="large"
                  icon={<ReloadOutlined />}
                  onClick={() => setActiveTab("flip")}
                  className="text-left justify-start"
                >
                  Lật thẻ
                </Button>
                <Button
                  type={activeTab === "typing" ? "primary" : "default"}
                  block
                  size="large"
                  icon={<EditOutlined />}
                  onClick={() => setActiveTab("typing")}
                  className="text-left justify-start"
                >
                  Luyện gõ từ
                </Button>
                <Button
                  type={activeTab === "order" ? "primary" : "default"}
                  block
                  size="large"
                  icon={<SortAscendingOutlined />}
                  onClick={() => setActiveTab("order")}
                  className="text-left justify-start"
                >
                  Sắp xếp lại từ
                </Button>
              </div>

              {/* Nút quay lại */}
              <div className="mt-6 pt-4 border-t">
                <Button danger block onClick={() => navigate(-1)}>
                  Quay lại
                </Button>
              </div>
            </div>
          </div>

          {/* Nội dung chính bên phải */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              {activeTab === "flip" && renderFlipTab()}
              {activeTab === "typing" && renderTypingTab()}
              {activeTab === "order" && renderOrderTab()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
