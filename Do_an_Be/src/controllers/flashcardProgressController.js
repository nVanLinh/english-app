import {
  getFlashcardStatsService,
  getLearningVocabularySetsService,
  updateFlashcardProgressService,
  startLearningVocabularySetService,
  getFlashcardProgressByVocabularySetService
} from "../services/flashcardProgressService.js";

// Lấy thống kê học từ vựng của user
export const getFlashcardStatsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await getFlashcardStatsService(userId);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    console.error("Error in getFlashcardStatsController:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thống kê từ vựng"
    });
  }
};

// Lấy danh sách bộ từ vựng đang học
export const getLearningVocabularySetsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await getLearningVocabularySetsService(userId);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    console.error("Error in getLearningVocabularySetsController:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách bộ từ vựng đang học"
    });
  }
};

// Cập nhật trạng thái học từ vựng
export const updateFlashcardProgressController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { flashcardId, isCorrect } = req.body;
    
    if (!flashcardId || typeof isCorrect !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin flashcardId hoặc isCorrect"
      });
    }
    
    const result = await updateFlashcardProgressService(userId, flashcardId, isCorrect);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data,
        message: "Cập nhật tiến độ thành công"
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    console.error("Error in updateFlashcardProgressController:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật tiến độ học từ vựng"
    });
  }
};

// Bắt đầu học bộ từ vựng mới
export const startLearningVocabularySetController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { vocabularySetId } = req.body;
    
    if (!vocabularySetId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin vocabularySetId"
      });
    }
    
    const result = await startLearningVocabularySetService(userId, vocabularySetId);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message
      });
    } else {
      res.status(result.statusCode || 400).json({
        success: false,
        alreadyExists: Boolean(result.alreadyExists),
        message: result.message
      });
    }
  } catch (error) {
    console.error("Error in startLearningVocabularySetController:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi bắt đầu học bộ từ vựng"
    });
  }
};

// Lấy trạng thái học tập của flashcards trong một bộ từ vựng
export const getFlashcardProgressByVocabularySetController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { vocabularySetId } = req.params;
    
    if (!vocabularySetId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin vocabularySetId"
      });
    }
    
    const result = await getFlashcardProgressByVocabularySetService(userId, vocabularySetId);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    console.error("Error in getFlashcardProgressByVocabularySetController:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy trạng thái học tập"
    });
  }
};