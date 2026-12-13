import { useEffect, useRef, useState } from "react";
import { Card, Button, List, Radio, Input, Tag, Tooltip } from "antd";
import useNotificationModal from "../../../hooks/useNotificationModal";
import { LeftOutlined, PlayCircleFilled, RightOutlined } from "@ant-design/icons";
import { countWords, clampTextByWords } from "../../../utils/levelUtils";
import { useNavigate, useParams } from "react-router-dom";
import { getLessonByCourseId } from "../../../api/lesson";
import { getExerciseByLessonId } from "../../../api/exercise";
import { getAllExerciseQuestion } from "../../../api/exerciseQuestion";
import { createExerciseAnswer, getExerciseAnswersByUserAndExercise, deleteExerciseAnswersByUserAndExercise } from "../../../api/exerciseAnswer";
import { getCourseEvaluation } from "../../../api/enrollment";
import Fireworks from "react-canvas-confetti/dist/presets/fireworks";

const LessonPage = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // courseId

  /** State */
  const [lessons, setLessons] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentExercise, setCurrentExercise] = useState(null);
  const [exerciseQuestions, setExerciseQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const messageApi = useNotificationModal();
  const [submitting, setSubmitting] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showFireworks, setShowFireworks] = useState(false)
  const [answerResults, setAnswerResults] = useState({});
  const [hasCompletedExercise, setHasCompletedExercise] = useState(false);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [exerciseStats, setExerciseStats] = useState({ correct: 0, total: 0 });


  const currentLesson = lessons[currentIndex];
  const user = JSON.parse(localStorage.getItem("user"));



  /** Kiểm tra bài tập đã hoàn thành chưa (điểm >= 6.0) */
  const checkExerciseCompleted = async (exerciseId) => {
    if (!user?.id || !exerciseId) return false;
    
    try {
      const res = await getExerciseAnswersByUserAndExercise(user.id, exerciseId);
      if (res.status === "OK" && res.data.length > 0) {
        // Lấy số lượng câu hỏi trong bài tập
        const questionsRes = await getAllExerciseQuestion({ 
          exerciseId: exerciseId,
          page: 1,
          limit: 100
        });
        const totalQuestions = (questionsRes.data.data || []).length;
        const answeredQuestions = res.data.length;
        
        // Phải trả lời đủ tất cả câu hỏi
        if (answeredQuestions < totalQuestions || totalQuestions === 0) {
          return false;
        }
        
        // Đánh giá hoàn thành với điểm tối đa (100% số câu tự động chấm đúng);
        // bài viết thuần túy chờ Admin chấm (pending) vẫn mở khóa để không kẹt tiến độ
        const hasPendingWriting = res.data.some((a) => a.review_status === 'pending');
        const autoGraded = res.data.filter((a) => a.review_status !== 'pending');
        if (autoGraded.length === 0 && hasPendingWriting) {
          return true;
        }

        let correctCount = 0;
        autoGraded.forEach((answer) => {
          if (answer.is_correct) {
            correctCount++;
          }
        });

        const denom = autoGraded.length || totalQuestions;
        const scorePercentage = (correctCount / denom) * 100;
        const score = Math.round((scorePercentage / 100) * 10 * 10) / 10;

        // Phải đạt điểm tối đa (10/10 = 100%) mới tính hoàn thành để mở khóa bài tiếp theo
        return denom > 0 && correctCount === denom && score === 10;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  /** Kiểm tra tất cả bài tập của một bài học đã hoàn thành chưa */
  const checkAllExercisesInLessonCompleted = async (exercises) => {
    if (!exercises || exercises.length === 0) return true; // Nếu không có bài tập, coi như đã hoàn thành
    
    for (const exercise of exercises) {
      const isCompleted = await checkExerciseCompleted(exercise.id);
      if (!isCompleted) {
        return false;
      }
    }
    return true;
  };

  /** Load lessons + exercises */
  const fetchLessons = async () => {
    try {
      const res = await getLessonByCourseId(id);
      
      // Đầu tiên, lấy tất cả bài học và bài tập
      const lessonsWithExercises = await Promise.all(
        res.data.map(async (lesson) => {
          try {
            const exRes = await getExerciseByLessonId(lesson.id);
            const exercises = exRes.data || [];
            
            // Kiểm tra trạng thái hoàn thành cho từng bài tập
            const exercisesWithStatus = await Promise.all(
              exercises.map(async (exercise) => {
                const isCompleted = await checkExerciseCompleted(exercise.id);
                return { ...exercise, isCompleted };
              })
            );
            
            return { ...lesson, exercises: exercisesWithStatus };
          } catch {
            return { ...lesson, exercises: [] };
          }
        })
      );
      
      // Sau đó, xác định bài học và bài tập nào được enable dựa trên việc hoàn thành bài học trước đó
      const lessonsWithEnabledExercises = [];
      for (let lessonIndex = 0; lessonIndex < lessonsWithExercises.length; lessonIndex++) {
        const lesson = lessonsWithExercises[lessonIndex];
        const exercises = lesson.exercises || [];
        
        // Kiểm tra xem bài học này có được enable không
        let lessonEnabled = false;
        if (lessonIndex === 0) {
          // Bài học đầu tiên luôn enabled
          lessonEnabled = true;
        } else {
          // Kiểm tra xem TẤT CẢ bài tập của bài học trước đó đã hoàn thành chưa
          const previousLesson = lessonsWithExercises[lessonIndex - 1];
          const previousExercises = previousLesson.exercises || [];
          lessonEnabled = await checkAllExercisesInLessonCompleted(previousExercises);
        }
        
        // Tất cả bài tập trong bài học này có cùng trạng thái enable với bài học
        const exercisesWithEnabled = exercises.map(ex => ({
          ...ex,
          isEnabled: lessonEnabled
        }));
        
        lessonsWithEnabledExercises.push({
          ...lesson,
          isEnabled: lessonEnabled, // Thêm trường isEnabled cho bài học
          exercises: exercisesWithEnabled
        });
      }
      
      setLessons(lessonsWithEnabledExercises);
    } catch (error) {
      messageApi.error("Không thể tải bài học!");
    } finally {
      setLoading(false);
    }
  };

  /** Load câu trả lời đã làm */
  const loadExistingAnswers = async (exerciseId) => {
    if (!user?.id || !exerciseId) return;
    
    try {
      setLoadingAnswers(true);
      const res = await getExerciseAnswersByUserAndExercise(user.id, exerciseId);
      
      if (res.status === "OK" && res.data.length > 0) {
        const answers = res.data;
        
        const answersMap = {};
        const resultsMap = {};
        
        let correctCount = 0;
        let totalCount = 0;
        
        answers.forEach(answer => {
          answersMap[answer.question_id] = answer.answer_text;
          resultsMap[answer.question_id] = answer.is_correct;
          
          totalCount++;
          if (answer.is_correct) {
            correctCount++;
          }
        });
        
        setSelectedAnswers(answersMap);
        setAnswerResults(resultsMap);
        setExerciseStats({ correct: correctCount, total: totalCount });
        setHasCompletedExercise(true);
      } else {
        setHasCompletedExercise(false);
      }
    } catch (error) {
      setHasCompletedExercise(false);
    } finally {
      setLoadingAnswers(false);
    }
  };

  /** Khi chọn bài tập */
  const handleSelectExercise = async (lessonIndex, exercise) => {
    // Kiểm tra lại trạng thái enable từ state hiện tại
    const currentLessonExercises = lessons[lessonIndex]?.exercises || [];
    const exerciseInState = currentLessonExercises.find(ex => ex.id === exercise.id);
    
    // Kiểm tra xem bài tập có được enable không
    if (!exerciseInState || !exerciseInState.isEnabled) {
      messageApi.warning("Bạn cần hoàn thành tất cả bài tập của bài học trước đó trước khi làm bài tập này!");
      return;
    }

    try {
      setCurrentIndex(lessonIndex);
      setCurrentExercise(exercise);
      setExerciseQuestions([]);
      setSelectedAnswers({});
      setAnswerResults({});
      setHasCompletedExercise(false);
      setExerciseStats({ correct: 0, total: 0 });

      const res = await getAllExerciseQuestion({ 
        exerciseId: exercise.id,
        page: 1,
        limit: 100 // Lấy tất cả câu hỏi
      });
      const questions = res.data.data || [];

      // convert options object thành array để render và sắp xếp theo thứ tự
      const normalizedQuestions = questions
        .sort((a, b) => (a.question_order || 1) - (b.question_order || 1)) // Sắp xếp theo thứ tự
        .map((q) => {
          let options = [];
          
          if (q.options) {
            if (Array.isArray(q.options)) {
              // Nếu là Array (format mới)
              options = q.options.map((option, index) => ({
                key: String.fromCharCode(65 + index), // A, B, C, D
                value: option
              }));
            } else if (typeof q.options === "object") {
              // Nếu là Object (format cũ)
              options = Object.entries(q.options).map(([key, value]) => ({ key, value }));
            }
          }
          
          return {
            ...q,
            options: options
          };
        });

      setExerciseQuestions(normalizedQuestions);
      
      // Load câu trả lời đã làm
      await loadExistingAnswers(exercise.id);
    } catch (err) {
      messageApi.error("Không thể tải câu hỏi!");
    }
  };

  // Khi chọn đáp án
  const handleSelectAnswer = (questionId, value) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: value }));

    // reset kết quả cũ (đúng/sai) nếu chọn lại
    setAnswerResults((prev) => ({ ...prev, [questionId]: undefined }));
  };

  // Reset bài tập
  const handleResetExercise = async () => {
    if (!user?.id || !currentExercise?.id) return;
    
    try {
      setSubmitting(true);
      
      // Hiển thị thông báo trước
      messageApi.success("Đã reset bài tập! Bạn có thể làm lại từ đầu.");
      
      // Sau đó mới thực hiện reset
      await deleteExerciseAnswersByUserAndExercise(user.id, currentExercise.id);
      
      // Reset state
      setSelectedAnswers({});
      setAnswerResults({});
      setHasCompletedExercise(false);
      setExerciseStats({ correct: 0, total: 0 });
      
      // Cập nhật trạng thái bài tập trong lessons: đánh dấu chưa hoàn thành
      setLessons(prevLessons => {
        let updatedCurrentLessonExercises = null;
        
        return prevLessons.map((lesson, lessonIdx) => {
          if (lessonIdx === currentIndex) {
            // Đánh dấu bài tập hiện tại chưa hoàn thành
            const updatedExercises = lesson.exercises.map((ex) => {
              if (ex.id === currentExercise.id) {
                return { ...ex, isCompleted: false, isEnabled: true }; // Vẫn enable để có thể làm lại
              }
              return ex;
            });
            
            // Lưu lại để sử dụng cho bài học tiếp theo
            updatedCurrentLessonExercises = updatedExercises;
            
            return { ...lesson, exercises: updatedExercises };
          }
          
          // Xử lý bài học tiếp theo
          if (lessonIdx === currentIndex + 1 && updatedCurrentLessonExercises) {
            // Kiểm tra xem các bài tập khác (trừ bài tập vừa reset) đã hoàn thành chưa
            const otherExercisesCompleted = updatedCurrentLessonExercises
              .filter(ex => ex.id !== currentExercise.id)
              .every(ex => ex.isCompleted);
            
            // Nếu tất cả bài tập khác đã hoàn thành, giữ nguyên trạng thái enable của bài học tiếp theo
            // (vì trước đó đã hoàn thành tất cả, chỉ reset để ôn lại)
            if (otherExercisesCompleted) {
              // Giữ nguyên trạng thái enable hiện tại (không disable)
              return lesson;
            } else {
              // Nếu còn bài tập chưa hoàn thành, disable cả bài học và tất cả bài tập
              const disabledExercises = lesson.exercises.map(ex => ({
                ...ex,
                isEnabled: false
              }));
              return { 
                ...lesson, 
                isEnabled: false, // Disable cả bài học
                exercises: disabledExercises 
              };
            }
          }
          
          return lesson;
        });
      });
      
    } catch (error) {
      messageApi.error("Không thể reset bài tập!");
    } finally {
      setSubmitting(false);
    }
  };


  // Hàm helper để hiển thị modal đánh giá khóa học
  const showCourseCompletionModal = (average_score, evaluation, levelUpgrade = null) => {
    const percentage = Math.round(average_score || 0);
    
    // Nếu có level upgrade, hiển thị thông báo level upgrade trước
    if (levelUpgrade && levelUpgrade.message) {
      // Hiển thị thông báo level upgrade
      messageApi.success(levelUpgrade.message, {
        title: '🎉 Nâng cấp Level',
        autoClose: false,
        onPrimaryClick: () => {
          messageApi.hideNotification();
          // Sau đó hiển thị modal hoàn thành khóa học
          setTimeout(() => {
            messageApi.showExerciseResult(
              percentage,
              100,
              evaluation,
              {
                title: '🎓 Hoàn thành khóa học',
                primaryButtonText: 'Xem khóa học của tôi',
                secondaryButtonText: 'Quay lại danh sách',
                onPrimaryClick: () => {
                  messageApi.hideNotification();
                  navigate('/my-courses');
                },
                onSecondaryClick: () => {
                  messageApi.hideNotification();
                  navigate('/courses');
                }
              }
            );
          }, 500);
        }
      });
    } else {
      // Không có level upgrade, hiển thị modal hoàn thành khóa học bình thường
      messageApi.showExerciseResult(
        percentage,
        100,
        evaluation,
        {
          title: '🎓 Hoàn thành khóa học',
          primaryButtonText: 'Xem khóa học của tôi',
          secondaryButtonText: 'Quay lại danh sách',
          onPrimaryClick: () => {
            messageApi.hideNotification();
            navigate('/my-courses');
          },
          onSecondaryClick: () => {
            messageApi.hideNotification();
            navigate('/courses');
          }
        }
      );
    }
  };

  const tryShowCourseEvaluation = async (delay = 0) => {
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          const evaluationResponse = await getCourseEvaluation(id);
          
          if (evaluationResponse.status === 'OK' && evaluationResponse.data) {
            const { average_score, evaluation, status, level_upgrade } = evaluationResponse.data;
            
            if (status === 'completed' && average_score !== null && evaluation) {
              showCourseCompletionModal(average_score, evaluation, level_upgrade);
              resolve(true);
            } else {
              resolve(false);
            }
          } else {
            resolve(false);
          }
        } catch (error) {
          resolve(false);
        }
      }, delay);
    });
  };

  const handleSubmit = async () => {
    // Kiểm tra xem bài tập hiện tại có được enable không
    const currentLesson = lessons[currentIndex];
    const currentExerciseInState = currentLesson?.exercises?.find(ex => ex.id === currentExercise?.id);
    if (!currentExerciseInState?.isEnabled) {
      messageApi.warning("Bạn không thể nộp bài tập này! Vui lòng hoàn thành các bài tập trước đó trước.");
      return;
    }
    
    const answeredCount = Object.keys(selectedAnswers).length;
    const totalQuestions = exerciseQuestions.length;
    
    // Kiểm tra nếu chưa làm đủ câu hỏi
    if (answeredCount < totalQuestions) {
      messageApi.warning(`Bạn chưa làm đủ câu hỏi! Đã trả lời ${answeredCount}/${totalQuestions} câu. Vui lòng hoàn thành tất cả câu hỏi trước khi nộp bài.`);
      return;
    }

    // if (answeredCount === 0) {
    //   messageApi.warning("Vui lòng trả lời ít nhất 1 câu!");
    //   return;
    // }

    try {
      setSubmitting(true);
      let correctCount = 0;
      let totalAnswered = 0;
      let autoGradedCount = 0;
      let hasWritingQuestion = false;

      for (const q of exerciseQuestions) {
        const userAnswer = selectedAnswers[q.id];
        if (!userAnswer) continue;

        totalAnswered++;

        if (q.type === "writing") {
          hasWritingQuestion = true;
          await createExerciseAnswer({
            user_id: user.id,
            question_id: q.id,
            answer_text: userAnswer,
            is_correct: null,
            review_status: 'pending',
          });
          setAnswerResults((prev) => ({ ...prev, [q.id]: 'pending' }));
          continue;
        }

        autoGradedCount++;
        
        // So sánh đáp án - hỗ trợ nhiều đáp án đúng (phân cách bằng dấu |)
        let isCorrect = false;
        if (q.correct_answer) {
          const correctAnswers = q.correct_answer.toString().split('|').map(ans => ans.trim().toLowerCase());
          isCorrect = correctAnswers.includes(userAnswer.toString().trim().toLowerCase());
        }

        if (isCorrect) {
          correctCount++;
        }

        await createExerciseAnswer({
          user_id: user.id,
          question_id: q.id,
          answer_text: userAnswer,
          is_correct: isCorrect,
          review_status: 'auto_graded',
        });

        setAnswerResults((prev) => ({ ...prev, [q.id]: isCorrect }));
      }

      // Tính điểm và kiểm tra điều kiện điểm tối đa (10/10 = 100%)
      const denom = autoGradedCount > 0 ? autoGradedCount : totalAnswered;
      const scorePercentage = denom > 0 ? (correctCount / denom) * 100 : 100;
      const isMaxScore = autoGradedCount === 0
        ? hasWritingQuestion
        : correctCount === autoGradedCount;
      const score = autoGradedCount === 0 && hasWritingQuestion
        ? 10.0
        : Math.round((scorePercentage / 100) * 10 * 10) / 10;
      
      // Đánh dấu bài tập đã hoàn thành và cập nhật stats
      setHasCompletedExercise(true);
      setExerciseStats({ correct: correctCount, total: totalAnswered });

      // Chỉ đánh dấu hoàn thành & mở khóa bài học tiếp theo khi đạt điểm tối đa (100%)
      if (isMaxScore) {
        // Cập nhật trạng thái bài tập hiện tại trong state
        setLessons(prevLessons => {
          return prevLessons.map((lesson, lessonIdx) => {
            if (lessonIdx === currentIndex) {
              // Đánh dấu bài tập hiện tại đã hoàn thành
              const updatedExercises = lesson.exercises.map((ex) => {
                if (ex.id === currentExercise.id) {
                  return { ...ex, isCompleted: true, isEnabled: true };
                }
                return ex;
              });
              
              return { ...lesson, exercises: updatedExercises };
            }
            
            // Nếu là bài học tiếp theo, kiểm tra xem tất cả bài tập của bài học trước đó đã hoàn thành chưa
            if (lessonIdx === currentIndex + 1) {
              const previousLesson = prevLessons[currentIndex];
              const previousExercises = previousLesson?.exercises || [];
              
              // Kiểm tra xem TẤT CẢ bài tập của bài học trước đó đã hoàn thành chưa
              let allPreviousCompleted = true;
              for (const prevEx of previousExercises) {
                // Nếu là bài tập vừa hoàn thành, coi như đã hoàn thành
                if (prevEx.id === currentExercise.id) {
                  continue;
                }
                if (!prevEx.isCompleted) {
                  allPreviousCompleted = false;
                  break;
                }
              }
              
              // Nếu tất cả bài tập của bài học trước đó đã hoàn thành, enable cả bài học và tất cả bài tập
              if (allPreviousCompleted) {
                const enabledExercises = lesson.exercises.map(ex => ({
                  ...ex,
                  isEnabled: true
                }));
                return { 
                  ...lesson, 
                  isEnabled: true, // Enable cả bài học
                  exercises: enabledExercises 
                };
              }
            }
            
            return lesson;
          });
        });
      }

      // Kiểm tra xem đây có phải là bài tập cuối cùng của khóa học không
      const isLastLesson = currentIndex === lessons.length - 1;
      const currentLessonExercises = lessons[currentIndex]?.exercises || [];
      const currentExerciseIndex = currentLessonExercises.findIndex(ex => ex.id === currentExercise.id);
      const isLastExercise = isLastLesson && currentExerciseIndex === currentLessonExercises.length - 1;
      const allCurrentExercisesDone = currentLessonExercises.every((ex) =>
        ex.id === currentExercise.id ? isMaxScore : ex.isCompleted === true
      );
      const isCourseCompleted = isLastExercise && isMaxScore;

      // Nếu đây là bài tập cuối cùng và đạt điểm tối đa, đợi backend cập nhật rồi hiển thị modal khóa học
      if (isCourseCompleted) {
        // Đợi một chút để đảm bảo progress đã được cập nhật, sau đó thử lấy đánh giá
        const success = await tryShowCourseEvaluation(1500);
        
        // Nếu lần đầu không thành công, thử lại sau 2 giây nữa
        if (!success) {
          const retrySuccess = await tryShowCourseEvaluation(2000);
          
          // Nếu vẫn không thành công, hiển thị thông báo thông thường
          if (!retrySuccess) {
            messageApi.success("Chúc mừng! Bạn đã hoàn thành tất cả bài học trong khóa học này!");
          }
        }
        
        return; // Không hiển thị modal bài tập nữa
      }

      // Hiển thị kết quả bằng modal với điểm số và sao (cho các trường hợp khác)
      let message = '';
      let primaryButtonText = allCurrentExercisesDone ? 'Học bài học tiếp theo' : 'Làm bài tập tiếp theo';
      let secondaryButtonText = 'Xem lại bài học';
      
      if (isMaxScore) {
        message = allCurrentExercisesDone
          ? '🎉 Xuất sắc! Bạn đã đạt điểm tối đa (100%) và mở khóa bài học tiếp theo!'
          : '🎉 Xuất sắc! Bạn đã đạt điểm tối đa (100%) cho bài tập này. Hãy hoàn thành các bài tập còn lại trong bài học!';
        setShowFireworks(true);
        setTimeout(() => setShowFireworks(false), 3000);
      } else {
        message = `📚 Bạn đạt ${score}/10. Cần đạt điểm tối đa (100% câu trả lời đúng) để mở khóa bài học tiếp theo!`;
        primaryButtonText = 'Làm lại bài tập';
        secondaryButtonText = 'Xem lại bài học';
      }

      messageApi.showExerciseResult(
        correctCount, 
        totalAnswered, 
        message,
        {
          primaryButtonText,
          secondaryButtonText,
          onPrimaryClick: () => {
            if (!isMaxScore) {
              // Đóng modal kết quả trước khi reset
              messageApi.hideNotification();
              // Nếu chưa đạt điểm tối đa, reset để làm lại
              handleResetExercise();
              // Scroll lên đầu trang sau khi reset
              setTimeout(() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const mainContainer = document.querySelector('.lg\\:col-span-9');
                if (mainContainer) {
                  mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }, 100);
            } else if (!allCurrentExercisesDone) {
              // Đã đạt 100% bài tập này nhưng bài học còn bài tập khác chưa xong
              messageApi.hideNotification();
              setCurrentExercise(null);
            } else {
              // Đạt điểm tối đa toàn bộ bài tập của bài học -> chuyển bài tiếp theo
              messageApi.hideNotification();
              
              // Kiểm tra xem có bài học tiếp theo không
              if (currentIndex < lessons.length - 1) {
                // Chuyển đến bài học tiếp theo
                setCurrentExercise(null);
                setCurrentIndex(currentIndex + 1);
                
                // Scroll lên đầu trang
                setTimeout(() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  const mainContainer = document.querySelector('.lg\\:col-span-9');
                  if (mainContainer) {
                    mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }, 100);
              } else {
                // Đã hết bài học, kiểm tra và hiển thị đánh giá khóa học
                setCurrentExercise(null);
                
                // Đợi một chút để đảm bảo progress đã được cập nhật
                setTimeout(async () => {
                  try {
                    const evaluationResponse = await getCourseEvaluation(id);
                    
                    if (evaluationResponse.status === 'OK' && evaluationResponse.data) {
                      const { average_score, evaluation, status } = evaluationResponse.data;
                      
                      // Chỉ hiển thị đánh giá nếu khóa học đã completed và có đánh giá
                      if (status === 'completed' && average_score !== null && evaluation) {
                        const percentage = Math.round(average_score || 0);
                        
                        // Hiển thị modal đánh giá khóa học
                        messageApi.showExerciseResult(
                          percentage,
                          100,
                          evaluation,
                          {
                            title: '🎓 Hoàn thành khóa học',
                            primaryButtonText: 'Xem khóa học của tôi',
                            secondaryButtonText: 'Quay lại danh sách',
                            onPrimaryClick: () => {
                              messageApi.hideNotification();
                              navigate('/my-courses');
                            },
                            onSecondaryClick: () => {
                              messageApi.hideNotification();
                              navigate('/courses');
                            }
                          }
                        );
                      } else {
                        // Nếu chưa có đánh giá, hiển thị thông báo thông thường
                        messageApi.success("Chúc mừng! Bạn đã hoàn thành tất cả bài học trong khóa học này!");
                      }
                    } else {
                      // Nếu không lấy được đánh giá, hiển thị thông báo thông thường
                      messageApi.success("Chúc mừng! Bạn đã hoàn thành tất cả bài học trong khóa học này!");
                    }
                  } catch (error) {
                    messageApi.success("Chúc mừng! Bạn đã hoàn thành tất cả bài học trong khóa học này!");
                  }
                }, 1000); // Đợi 1 giây để đảm bảo progress đã được cập nhật
              }
            }
          },
          onSecondaryClick: () => {
            // Đóng modal kết quả trước
            messageApi.hideNotification();
            // Xem lại bài học của bài tập vừa làm
            setCurrentExercise(null);
            // Scroll lên đầu trang sau khi component render
            setTimeout(() => {
              // Thử scroll window trước
              window.scrollTo({ top: 0, behavior: 'smooth' });
              // Nếu không được thì scroll container chính
              const mainContainer = document.querySelector('.lg\\:col-span-9');
              if (mainContainer) {
                mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }, 100);
          }
        }
      );

    } catch (error) {
      messageApi.error("Có lỗi xảy ra khi lưu kết quả!");
    } finally {
      setSubmitting(false);
    }
  };

  /** Effect */
  useEffect(() => {
    fetchLessons();
  }, [id]);

  return (
    <div className="h-screen w-full overflow-hidden bg-white flex flex-col" style={{ overflow: "hidden" }}>
      {showFireworks && <Fireworks autorun={{ speed: 3 }} />}

      {/* Top bar */}
      <div className="w-full h-11 bg-[#2f3641] text-white flex items-center gap-3 px-4">
        <button
          onClick={() => navigate("/courses")}
          className="flex items-center justify-center w-7 h-7 rounded hover:bg-white/10"
        >
          <LeftOutlined />
        </button>
        <span className="font-semibold truncate">
          {currentExercise ? currentExercise.title : currentLesson ? currentLesson.title : "Đang tải..."}
        </span>
      </div>

      {/* Main content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Nội dung bên trái */}
        <div className="lg:col-span-9 overflow-y-auto pb-24">
          {currentExercise ? (() => {
            // Kiểm tra xem bài tập hiện tại có được enable không
            const currentLessonExercises = lessons[currentIndex]?.exercises || [];
            const currentExerciseInState = currentLessonExercises.find(ex => ex.id === currentExercise.id);
            const isExerciseEnabled = currentExerciseInState?.isEnabled ?? true;
            
            return (
            <div className="max-w-4xl mx-auto flex flex-col mt-8">
              {/* Cảnh báo nếu bài tập không được enable */}
              {!isExerciseEnabled && (
                <div className="rounded-lg px-6 py-4 mb-6 shadow-lg bg-gradient-to-r from-red-500 to-red-600">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-lg">🔒</span>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white mb-1">
                        Bài tập này chưa được mở khóa
                      </h2>
                      <div className="text-white/90 text-sm">
                        Bạn cần hoàn thành tất cả các bài tập trước đó trước khi làm bài tập này.
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Exercise Header - chỉ hiển thị khi chưa hoàn thành */}
              {!hasCompletedExercise && (
                <div className="rounded-lg px-6 py-4 mb-6 shadow-lg bg-gradient-to-r from-green-600 to-green-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-lg">📝</span>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1">
                        {currentExercise.title}
                      </h2>
                      <div className="text-white/80 text-sm">
                        Bài tập • {exerciseQuestions.length} câu hỏi
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Completed Exercise Info - hiển thị thay thế header khi đã hoàn thành */}
              {hasCompletedExercise && (
                <div className="rounded-xl p-6 mb-6 border bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xl">✅</span>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-1">
                          {currentExercise.title}
                        </h2>
                        <div className="text-gray-600 text-sm">
                          Bài tập đã hoàn thành • {exerciseQuestions.length} câu hỏi
                        </div>
                      </div>
                    </div>
                    <Button
                      type="primary"
                      danger
                      onClick={handleResetExercise}
                      loading={submitting}
                      className="border-0 px-4 py-2 h-auto font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      🔄 Làm lại
                    </Button>
                  </div>
                  
                  <div className="mt-4 bg-white rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-center gap-8">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{exerciseStats.correct}</div>
                        <div className="text-sm text-gray-600">Câu đúng</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{exerciseStats.total}</div>
                        <div className="text-sm text-gray-600">Tổng câu</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {exerciseStats.total > 0 ? Math.round((exerciseStats.correct / exerciseStats.total) * 100) : 0}%
                        </div>
                        <div className="text-sm text-gray-600">Tỷ lệ</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {exerciseQuestions.map((q, idx) => (
                <Card key={q.id} className="w-full mb-6 shadow-md border-0 rounded-xl overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {q.question_text}
                      </h3>
                    </div>
                  </div>
                  <div className="p-6">

                    {q.type === "multiple_choice" && q.options?.length > 0 ? (
                      <Radio.Group
                        className="flex flex-col gap-3"
                        value={selectedAnswers[q.id] || null}
                        onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                        disabled={hasCompletedExercise || !isExerciseEnabled}
                      >
                        {q.options.map((opt) => {
                          const isSelected = selectedAnswers[q.id] === opt.key;
                          const result = answerResults[q.id];
                          const isCorrect = result === true && isSelected;
                          const isWrong = result === false && isSelected;
                          const correctAnswers = q.correct_answer?.toString().split('|').map(ans => ans.trim()) || [];
                          const isCorrectAnswer = hasCompletedExercise && correctAnswers.includes(opt.key);

                          return (
                            <div
                              key={opt.key}
                              className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                                isCorrect
                                  ? "border-green-500 bg-green-50"
                                  : isWrong
                                  ? "border-red-500 bg-red-50"
                                  : isCorrectAnswer
                                  ? "border-green-500 bg-green-50"
                                  : isSelected
                                  ? "border-blue-500 bg-blue-50"
                                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                              }`}
                            >
                              <Radio
                                value={opt.key}
                                className="w-full"
                                style={{
                                  color: isCorrect || isCorrectAnswer ? "green" : isWrong ? "red" : "inherit",
                                  fontWeight: isCorrect || isWrong || isCorrectAnswer ? "bold" : "normal",
                                }}
                              >
                                <span className={`ml-2 ${
                                  isCorrect || isCorrectAnswer ? "text-green-700" : 
                                  isWrong ? "text-red-700" : "text-gray-700"
                                }`}>
                                  {opt.key}. {opt.value}
                                  {isCorrectAnswer && hasCompletedExercise && (
                                    <span className="ml-2 text-green-600 font-bold">✓</span>
                                  )}
                                  {isWrong && hasCompletedExercise && (
                                    <span className="ml-2 text-red-600 font-bold">✗</span>
                                  )}
                                </span>
                              </Radio>
                            </div>
                          );
                        })}
                      </Radio.Group>
                    ) : q.type === "fill_blank" ? (
                      <Input
                        placeholder="Điền đáp án..."
                        value={selectedAnswers[q.id] || ""}
                        onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                        className={`h-12 text-lg ${
                          hasCompletedExercise && answerResults[q.id] === false 
                            ? "border-red-500 bg-red-50" 
                            : hasCompletedExercise && answerResults[q.id] === true
                            ? "border-green-500 bg-green-50"
                            : ""
                        }`}
                        disabled={hasCompletedExercise || !isExerciseEnabled}
                      />
                    ) : q.type === "writing" ? (
                      <div>
                        <Input.TextArea
                          rows={7}
                          placeholder={`Viết bài làm của bạn (tối đa ${q.max_words || 200} từ)...`}
                          value={selectedAnswers[q.id] || ""}
                          onChange={(e) => {
                            const maxW = q.max_words || 200;
                            const clamped = clampTextByWords(e.target.value, maxW);
                            handleSelectAnswer(q.id, clamped);
                          }}
                          disabled={hasCompletedExercise || !isExerciseEnabled}
                          className="text-base"
                        />
                        <div className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-gray-500">
                            Giới hạn tối đa: {q.max_words || 200} chữ
                          </span>
                          <span className={`font-semibold ${
                            countWords(selectedAnswers[q.id] || "") >= (q.max_words || 200)
                              ? "text-red-600"
                              : "text-blue-600"
                          }`}>
                            {countWords(selectedAnswers[q.id] || "")} / {q.max_words || 200} chữ
                          </span>
                        </div>
                      </div>
                    ) : null}

                    {/* Hiển thị đáp án và giải thích sau khi nộp bài */}
                    {hasCompletedExercise && (
                      <div className="mt-4 space-y-3">
                        {/* Hiển thị đáp án của học sinh và đáp án đúng */}
                        {q.type === "writing" ? (
                          <div className="p-3 border-l-4 rounded-r-lg bg-amber-50 border-amber-400">
                            <span className="text-sm font-semibold text-amber-700">
                              {answerResults[q.id] === true
                                ? "✅ Bài viết đạt yêu cầu"
                                : answerResults[q.id] === false
                                ? "⚠️ Bài viết cần cải thiện"
                                : "⏳ Đã nộp bài viết (Chờ giảng viên/Admin chấm điểm & nhận xét)"}
                            </span>
                          </div>
                        ) : (
                        <div className="space-y-2">
                          {/* Đáp án của học sinh */}
                          <div className={`p-3 border-l-4 rounded-r-lg ${
                            answerResults[q.id] 
                              ? "bg-green-50 border-green-400" 
                              : "bg-red-50 border-red-400"
                          }`}>
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-semibold ${
                                answerResults[q.id] ? "text-green-600" : "text-red-600"
                              }`}>
                                {answerResults[q.id] ? "✅ Đúng" : "❌ Sai"}
                              </span>
                              <span className={`font-medium ${
                                answerResults[q.id] ? "text-green-700" : "text-red-700"
                              }`}>
                                Đáp án của bạn: <strong>{selectedAnswers[q.id] || "Chưa trả lời"}</strong>
                              </span>
                            </div>
                          </div>

                          {/* Đáp án đúng - chỉ hiển thị khi học sinh trả lời sai */}
                          {!answerResults[q.id] && q.correct_answer && (
                            <div className="p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
                              <div className="flex items-center gap-2">
                                <span className="text-blue-600 text-sm font-semibold">📝 Đáp án đúng:</span>
                                <span className="text-blue-700 font-medium">
                                  {q.correct_answer?.toString().replace(/\|/g, ' hoặc ')}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                        )}

                        {/* Hiển thị giải thích nếu có */}
                        {q.explanation && (
                          <div className="p-4 bg-purple-50 border-l-4 border-purple-400 rounded-r-lg">
                            <div className="flex items-start gap-3">
                              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-white text-xs font-bold">💡</span>
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-purple-800 mb-2">Giải thích:</h4>
                                <p className="text-sm text-purple-700 leading-relaxed whitespace-pre-line">
                                  {q.explanation}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              ))}

              {/* Submit Section */}
              {!hasCompletedExercise && (
                <div className={`rounded-xl p-6 mt-8 border ${
                  Object.keys(selectedAnswers).length === exerciseQuestions.length 
                    ? "bg-gradient-to-r from-green-50 to-blue-50 border-green-200" 
                    : "bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200"
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">
                        {Object.keys(selectedAnswers).length === exerciseQuestions.length 
                          ? "✅ Hoàn thành bài tập" 
                          : "⚠️ Chưa hoàn thành bài tập"}
                      </h3>
                      <p className={`text-sm ${
                        Object.keys(selectedAnswers).length === exerciseQuestions.length 
                          ? "text-green-600" 
                          : "text-orange-600"
                      }`}>
                        Đã trả lời {Object.keys(selectedAnswers).length} / {exerciseQuestions.length} câu hỏi
                        {Object.keys(selectedAnswers).length < exerciseQuestions.length && 
                          ` (Còn ${exerciseQuestions.length - Object.keys(selectedAnswers).length} câu chưa trả lời)`
                        }
                      </p>
                    </div>
                    <Button
                      type="primary"
                      size="large"
                      loading={submitting}
                      onClick={handleSubmit}
                      disabled={!isExerciseEnabled}
                      className={`border-0 px-8 py-2 h-auto font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-200 ${
                        Object.keys(selectedAnswers).length === exerciseQuestions.length 
                          ? "bg-gradient-to-r from-green-500 to-blue-500" 
                          : "bg-gradient-to-r from-orange-500 to-red-500"
                      } ${!isExerciseEnabled ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {submitting ? "Đang nộp..." : !isExerciseEnabled ? "Bài tập chưa được mở khóa" : "Nộp bài"}
                    </Button>
                  </div>
                </div>
              )}

            </div>
            );
          })() : (
            // Video bài học
            <>
              <div className="w-full h-full bg-black flex items-center justify-center">
                {currentLesson?.video_url ? (
                  <iframe
                    key={currentLesson.id}
                    src={`https://www.youtube.com/embed/${currentLesson.video_url.includes("watch?v=") ? new URL(currentLesson.video_url).searchParams.get("v") : currentLesson.video_url.split("youtu.be/")[1]?.split("?")[0]}`}
                    title={currentLesson.title}
                    allowFullScreen
                    className="w-[90%] h-full rounded"
                  ></iframe>
                ) : (
                  "Chưa có video bài học"
                )}
              </div>
              {/* Lesson Content Section */}
              <div className="bg-white shadow-lg rounded-lg mx-4 lg:mx-6 mt-6 overflow-hidden">
                {/* Header với gradient background */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <PlayCircleFilled className="text-white text-lg" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-white mb-1">
                        {currentLesson?.title}
                      </h1>
                      <div className="flex items-center gap-4 text-blue-100 text-sm">
                        <span>Bài học {currentIndex + 1} / {lessons.length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content với typography đẹp */}
                <div className="px-6 py-6">
                  <div className="prose prose-lg max-w-none">
                    <div className="text-gray-700 leading-relaxed whitespace-pre-line text-base">
                      {currentLesson?.content}
                    </div>
                  </div>
                  
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-3 overflow-y-auto pb-24 border-2 border-gray-200">
          <Card className="shadow-sm max-h-screen" bodyStyle={{ padding: 0 }}>
            <div className="px-4 py-3 font-bold border-b text-xl">Nội dung khóa học</div>
            <List
              itemLayout="horizontal"
              dataSource={lessons}
              renderItem={(item, index) => (
                <div key={item.id}>
                  {/* Bài học */}
                  <List.Item
                    className={`transition-colors ${
                      !item.isEnabled 
                        ? "opacity-50 cursor-not-allowed bg-gray-100" 
                        : "cursor-pointer hover:bg-gray-100"
                    } ${index === currentIndex && !currentExercise && item.isEnabled ? "bg-blue-100" : ""}`}
                    style={{ padding: "12px 20px" }}
                    onClick={(e) => {
                      if (!item.isEnabled) {
                        e.preventDefault();
                        e.stopPropagation();
                        messageApi.warning("Bạn cần hoàn thành tất cả bài tập của bài học trước đó trước khi học bài học này!");
                        return false;
                      }
                      setCurrentIndex(index);
                      setCurrentExercise(null);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {!item.isEnabled && index > 0 && (
                        <span className="text-gray-500 text-base">🔒</span>
                      )}
                      <span className={`font-medium text-sm ${!item.isEnabled ? "text-gray-500" : ""}`}>
                        {index + 1}. {item.title}
                      </span>
                    </div>
                  </List.Item>

                  {/* Bài tập */}
                  {item.exercises?.length > 0 && (
                    <div className="pl-8">
                      <List
                        dataSource={item.exercises}
                        renderItem={(ex, exIndex) => {
                          const isDisabled = !ex.isEnabled;
                          const isCompleted = ex.isCompleted;
                          return (
                            <List.Item
                              className={`rounded-md !pl-3 transition-all ${
                                isDisabled 
                                  ? "opacity-50 cursor-not-allowed bg-gray-100" 
                                  : "cursor-pointer hover:bg-gray-100 active:bg-gray-200"
                              } ${currentExercise?.id === ex.id && !isDisabled ? "bg-blue-100" : ""} ${
                                isCompleted ? "border-l-4 border-green-500" : ""
                              }`}
                              onClick={(e) => {
                                if (isDisabled) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  messageApi.warning("Bạn cần hoàn thành tất cả bài tập của bài học trước đó trước khi làm bài tập này!");
                                  return false;
                                }
                                handleSelectExercise(index, ex);
                              }}
                              style={isDisabled ? { 
                                userSelect: 'none',
                                WebkitUserSelect: 'none',
                                MozUserSelect: 'none',
                                msUserSelect: 'none'
                              } : {}}
                            >
                              <div className="flex items-center gap-2 w-full">
                                {isCompleted ? (
                                  <span className="text-green-600 text-base">✓</span>
                                ) : isDisabled ? (
                                  <span className="text-gray-500 text-base">🔒</span>
                                ) : (
                                  <span className="text-blue-600">➜</span>
                                )}
                                <div className="flex-1">
                                  <span className={`text-sm block ${
                                    isDisabled 
                                      ? "text-gray-500" 
                                      : isCompleted 
                                        ? "text-green-700 font-medium" 
                                        : "text-gray-800"
                                  }`}>
                                    Bài tập: {ex.title}
                                  </span>
                                </div>
                              </div>
                            </List.Item>
                          );
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            />
          </Card>
        </div>


      </div>
      {/* Bottom fixed controls */}
      {(() => {
        const activeLessonExercises = lessons[currentIndex]?.exercises || [];
        const hasCompletedAllCurrentExercises =
          activeLessonExercises.length === 0 ||
          activeLessonExercises.every((ex) => ex.isCompleted === true);
        const isLastLessonPage = currentIndex >= lessons.length - 1;
        const canMoveNextLesson = !isLastLessonPage && hasCompletedAllCurrentExercises;
        const nextDisabledTooltip =
          !isLastLessonPage && !hasCompletedAllCurrentExercises
            ? "Hoàn thành tất cả bài tập trong bài học này với điểm tối đa (100%) để mở khóa bài tiếp theo"
            : "";

        return (
          <div className="w-full border-t bg-[#F0F0F0] px-6 py-3 flex items-center justify-center shadow-md gap-3">
            <Button
              icon={<LeftOutlined />}
              className="rounded-full px-5"
              disabled={currentIndex === 0}
              onClick={() => {
                setCurrentExercise(null);
                setCurrentIndex((prev) => Math.max(prev - 1, 0));
              }}
            >
              BÀI TRƯỚC
            </Button>
            <Tooltip title={nextDisabledTooltip}>
              <span>
                <Button
                  type="primary"
                  className="rounded-full px-5"
                  disabled={!canMoveNextLesson}
                  onClick={() => {
                    if (!canMoveNextLesson) return;
                    setCurrentExercise(null);
                    setCurrentIndex((prev) => Math.min(prev + 1, lessons.length - 1));
                  }}
                >
                  BÀI TIẾP THEO <RightOutlined />
                </Button>
              </span>
            </Tooltip>
          </div>
        );
      })()}
      <messageApi.NotificationModalComponent />
    </div>
  );
};

export default LessonPage;
