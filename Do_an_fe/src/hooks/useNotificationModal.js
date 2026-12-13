import { useState } from 'react';
import NotificationModal from '../components/common/NotificationModal';

const useNotificationModal = () => {
  const [notification, setNotification] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    showScore: false,
    score: 0,
    totalQuestions: 0,
    showStars: false,
    stars: 0,
    primaryButtonText: 'Đóng',
    secondaryButtonText: null,
    onPrimaryClick: null,
    onSecondaryClick: null,
    autoClose: false,
    // autoCloseDelay: 3000
  });

  const showNotification = (config) => {
    setNotification({
      ...notification,
      ...config,
      visible: true
    });
  };

  const hideNotification = () => {
    setNotification(prev => ({
      ...prev,
      visible: false
    }));
  };

  // Convenience methods - tương thích với message API
  const success = (content, options = {}) => {
    showNotification({
      type: 'success',
      title: 'Thành công',
      message: typeof content === 'string' ? content : content.content,
      autoClose: true,
      autoCloseDelay: 5000,
      ...options
    });
  };

  const error = (content, options = {}) => {
    showNotification({
      type: 'error',
      title: 'Lỗi',
      message: typeof content === 'string' ? content : content.content,
      ...options
    });
  };

  const warning = (content, options = {}) => {
    showNotification({
      type: 'warning',
      title: 'Cảnh báo',
      message: typeof content === 'string' ? content : content.content,
      ...options
    });
  };

  const info = (content, options = {}) => {
    showNotification({
      type: 'info',
      title: 'Thông báo',
      message: typeof content === 'string' ? content : content.content,
      // autoClose: true,
      autoCloseDelay: 3000,
      ...options
    });
  };

  // Methods cho kết quả bài tập
  const showExerciseResult = (score, totalQuestions, message, options = {}) => {
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const stars = Math.min(5, Math.max(1, Math.ceil(percentage / 20)));
    
    showNotification({
      type: 'exercise-result',
      title: 'Kết quả bài tập',
      message,
      showScore: true,
      score,
      totalQuestions,
      showStars: true,
      stars,
      autoClose: false, // Không tự tắt, chỉ tắt khi click ra ngoài hoặc nút
      ...options
    });
  };

  const showQuizResult = (score, totalQuestions, message, options = {}) => {
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const stars = Math.min(5, Math.max(1, Math.ceil(percentage / 20)));
    
    showNotification({
      type: 'exercise-result',
      title: 'Kết quả bài kiểm tra',
      message,
      showScore: true,
      score,
      totalQuestions,
      showStars: true,
      stars,
      autoClose: false, // Không tự tắt, chỉ tắt khi click ra ngoài hoặc nút
      ...options
    });
  };

  // Component để render modal
  const NotificationModalComponent = () => (
    <NotificationModal
      visible={notification.visible}
      onClose={hideNotification}
      type={notification.type}
      title={notification.title}
      message={notification.message}
      showScore={notification.showScore}
      score={notification.score}
      totalQuestions={notification.totalQuestions}
      showStars={notification.showStars}
      stars={notification.stars}
      primaryButtonText={notification.primaryButtonText}
      secondaryButtonText={notification.secondaryButtonText}
      onPrimaryClick={notification.onPrimaryClick}
      onSecondaryClick={notification.onSecondaryClick}
      autoClose={notification.autoClose}
      autoCloseDelay={notification.autoCloseDelay}
    />
  );

  return {
    // Tương thích với message API
    success,
    error,
    warning,
    info,
    
    // Methods nâng cao
    showNotification,
    hideNotification,
    showExerciseResult,
    showQuizResult,
    
    // Component
    NotificationModalComponent
  };
};

export default useNotificationModal;
