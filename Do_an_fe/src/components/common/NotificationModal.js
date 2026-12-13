import React from 'react';
import { Modal, Button, Typography, Space } from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  InfoCircleOutlined, 
  CloseCircleOutlined,
  TrophyOutlined,
  StarOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const NotificationModal = ({ 
  visible, 
  onClose, 
  type = 'info', 
  title, 
  message, 
  showScore = false,
  score = 0,
  totalQuestions = 0,
  showStars = false,
  stars = 0,
  primaryButtonText = 'Đóng',
  secondaryButtonText = null,
  onPrimaryClick = null,
  onSecondaryClick = null,
  autoClose = false,
  autoCloseDelay = 3000
}) => {
  // Auto close modal after delay
  React.useEffect(() => {
    if (autoClose && visible) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [autoClose, visible, autoCloseDelay, onClose]);

  const getIconAndColor = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircleOutlined className="text-6xl text-green-500" />,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          titleColor: 'text-green-800'
        };
      case 'error':
        return {
          icon: <CloseCircleOutlined className="text-6xl text-red-500" />,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          titleColor: 'text-red-800'
        };
      case 'warning':
        return {
          icon: <ExclamationCircleOutlined className="text-6xl text-yellow-500" />,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          titleColor: 'text-yellow-800'
        };
      case 'exercise-result':
        return {
          icon: <TrophyOutlined className="text-6xl text-blue-500" />,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          titleColor: 'text-blue-800'
        };
      default:
        return {
          icon: <InfoCircleOutlined className="text-6xl text-blue-500" />,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          titleColor: 'text-blue-800'
        };
    }
  };

  const { icon, bgColor, borderColor, titleColor } = getIconAndColor();

  const handlePrimaryClick = () => {
    if (onPrimaryClick) {
      onPrimaryClick();
    } else {
      onClose();
    }
  };

  const handleSecondaryClick = () => {
    if (onSecondaryClick) {
      onSecondaryClick();
    }
  };

  const renderScore = () => {
    if (!showScore) return null;
    
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    
    return (
      <div className="text-center mb-6">
        <div className="text-5xl font-bold text-blue-600 mb-2">
          {score}/{totalQuestions}
        </div>
        <div className="text-2xl font-semibold text-gray-700 mb-2">
          {percentage}% chính xác
        </div>
        <div className="text-lg text-gray-600">
          {percentage >= 80 ? 'Xuất sắc!' : 
           percentage >= 60 ? 'Tốt!' : 
           percentage >= 40 ? 'Khá!' : 'Cần cải thiện!'}
        </div>
      </div>
    );
  };

  const renderStars = () => {
    if (!showStars) return null;
    
    return (
      <div className="text-center mb-6">
        <div className="flex justify-center space-x-2 mb-2">
          {[...Array(5)].map((_, index) => (
            <StarOutlined 
              key={index}
              className={`text-4xl ${
                index < stars ? 'text-yellow-400' : 'text-gray-300'
              }`}
            />
          ))}
        </div>
        <div className="text-lg text-gray-600">
          {stars === 5 ? 'Hoàn hảo!' :
           stars === 4 ? 'Rất tốt!' :
           stars === 3 ? 'Tốt!' :
           stars === 2 ? 'Khá!' :
           stars === 1 ? 'Cần cải thiện!' : 'Hãy thử lại!'}
        </div>
      </div>
    );
  };

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={null}
      centered
      width={600}
      className="notification-modal"
      closable={true}
      maskClosable={true}
      styles={{
        // body: { padding: '0' },
        content: { 
          borderRadius: '16px',
          // overflow: 'hidden',
          padding: '0',
        }
      }}
    >
      <div className={`p-6 rounded-lg ${bgColor} ${borderColor} border-2`}>
        {/* Icon */}
        <div className="text-center mb-6">
          {icon}
        </div>

        {/* Title */}
        {title && (
          <Title level={2} className={`text-center mb-4 ${titleColor}`}>
            {title}
          </Title>
        )}

        {/* Score & Stars only for exercise-result */}
        {type === 'exercise-result' && (
          <>
            {/* Score Display */}
            {renderScore()}

            {/* Stars Display */}
            {renderStars()}
          </>
        )}

        {/* Message */}
        {message && (
          <div className="text-center mb-8">
            <Text className="text-lg text-gray-700 leading-relaxed">
              {message}
            </Text>
          </div>
        )}

        {/* Buttons - chỉ hiển thị cho exercise-result */}
        {type === 'exercise-result' && (
          <div className="text-center">
            <Space size="large">
              <Button
                type="primary"
                size="large"
                className="px-8 py-2 h-auto text-lg font-semibold"
                onClick={handlePrimaryClick}
              >
                {primaryButtonText}
              </Button>
              {secondaryButtonText && (
                <Button
                  size="large"
                  className="px-8 py-2 h-auto text-lg font-semibold"
                  onClick={handleSecondaryClick}
                >
                  {secondaryButtonText}
                </Button>
              )}
            </Space>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default NotificationModal;
