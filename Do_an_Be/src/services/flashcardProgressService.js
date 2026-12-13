import db from "../models/index.js";
import { Op } from "sequelize";

const { User, Flashcard, FlashcardProgress, VocabularySet } = db;

// Lấy thống kê học từ vựng của user
export const getFlashcardStatsService = async (userId) => {
  try {
    const stats = await FlashcardProgress.findAll({
      where: { user_id: userId },
      attributes: [
        'status',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const result = {
      total: 0,
      learning: 0,
      learned: 0
    };

    stats.forEach(stat => {
      result[stat.status] = parseInt(stat.count);
      result.total += parseInt(stat.count);
    });

    return {
      success: true,
      data: result
    };
  } catch (error) {
    console.error("Error getting flashcard stats:", error);
    return {
      success: false,
      message: "Lỗi khi lấy thống kê từ vựng"
    };
  }
};

// Lấy danh sách bộ từ vựng đang học
export const getLearningVocabularySetsService = async (userId) => {
  try {
    // Lấy danh sách vocabulary_set_id đang học
    const learningSets = await FlashcardProgress.findAll({
      where: { 
        user_id: userId,
        status: ['learning', 'learned']
      },
      attributes: ['vocabulary_set_id'],
      group: ['vocabulary_set_id'],
      raw: true
    });

    // Lấy thông tin chi tiết từng bộ từ vựng
    const setsWithStats = await Promise.all(
      learningSets.map(async (item) => {
        const vocabularySetId = item.vocabulary_set_id;
        
        // Lấy thông tin bộ từ vựng
        const vocabularySet = await VocabularySet.findByPk(vocabularySetId);
        if (!vocabularySet) return null;

        // Lấy thống kê progress
        const progress = await FlashcardProgress.findAll({
          where: {
            user_id: userId,
            vocabulary_set_id: vocabularySetId
          },
          attributes: [
            'status',
            [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
          ],
          group: ['status'],
          raw: true
        });

        const stats = {
          learning: 0,
          learned: 0,
          total: 0
        };

        progress.forEach(stat => {
          stats[stat.status] = parseInt(stat.count);
          stats.total += parseInt(stat.count);
        });

        const totalInSet = vocabularySet.total_words > 0 ? vocabularySet.total_words : stats.total;
        const denom = Math.max(totalInSet, stats.total);

        return {
          id: vocabularySet.id,
          title: vocabularySet.title,
          total_words: vocabularySet.total_words || stats.total,
          stats: stats,
          progress_percent: denom > 0 ? Math.min(100, Math.round((stats.learned / denom) * 100)) : 0
        };
      })
    );

    // Filter out null values
    const validSets = setsWithStats.filter(set => set !== null);

    return {
      success: true,
      data: validSets
    };
  } catch (error) {
    console.error("Error getting learning vocabulary sets:", error);
    return {
      success: false,
      message: "Lỗi khi lấy danh sách bộ từ vựng đang học"
    };
  }
};

// Cập nhật trạng thái học từ vựng
export const updateFlashcardProgressService = async (userId, flashcardId, isCorrect) => {
  try {
    const progress = await FlashcardProgress.findOne({
      where: {
        user_id: userId,
        flashcard_id: flashcardId
      }
    });

    if (!progress) {
      // Tạo mới progress nếu chưa có
      const flashcard = await Flashcard.findByPk(flashcardId);
      if (!flashcard) {
        return {
          success: false,
          message: "Không tìm thấy từ vựng"
        };
      }

      const newProgress = await FlashcardProgress.create({
        user_id: userId,
        flashcard_id: flashcardId,
        vocabulary_set_id: flashcard.vocabulary_set_id,
        status: isCorrect ? 'learned' : 'learning',
        mastery_level: isCorrect ? 1 : 0,
        review_count: 1,
        correct_count: isCorrect ? 1 : 0,
        incorrect_count: isCorrect ? 0 : 1,
        last_reviewed: new Date(),
        next_review: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 ngày
      });

      return {
        success: true,
        data: newProgress
      };
    }

    // Cập nhật progress hiện có
    const updateData = {
      review_count: progress.review_count + 1,
      last_reviewed: new Date()
    };

    if (isCorrect) {
      updateData.correct_count = progress.correct_count + 1;
      updateData.mastery_level = Math.min(progress.mastery_level + 1, 2);
      updateData.status = 'learned';
      updateData.next_review = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 ngày
    } else {
      updateData.incorrect_count = progress.incorrect_count + 1;
      updateData.mastery_level = Math.max(progress.mastery_level - 1, 0);
      updateData.status = 'learning';
      updateData.next_review = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 ngày
    }

    await progress.update(updateData);

    return {
      success: true,
      data: progress
    };
  } catch (error) {
    console.error("Error updating flashcard progress:", error);
    return {
      success: false,
      message: "Lỗi khi cập nhật tiến độ học từ vựng"
    };
  }
};

// Bắt đầu học bộ từ vựng mới
export const startLearningVocabularySetService = async (userId, vocabularySetId) => {
  try {
    const vocabularySet = await VocabularySet.findByPk(vocabularySetId);
    if (!vocabularySet) {
      return {
        success: false,
        message: "Không tìm thấy bộ từ vựng"
      };
    }

    // Kiểm tra xem bộ từ vựng đã có trong danh sách đang học của user chưa
    const existingSetProgressCount = await FlashcardProgress.count({
      where: {
        user_id: userId,
        vocabulary_set_id: vocabularySetId
      }
    });

    if (existingSetProgressCount > 0) {
      return {
        success: false,
        alreadyExists: true,
        statusCode: 409,
        message: "Đã có bộ từ vựng trong danh sách của bạn"
      };
    }

    // Lấy tất cả flashcards trong bộ từ vựng
    const flashcards = await Flashcard.findAll({
      where: { vocabulary_set_id: vocabularySetId },
      attributes: ['id', 'vocabulary_set_id']
    });

    if (flashcards.length === 0) {
      return {
        success: false,
        message: "Bộ từ vựng này chưa có từ vựng nào"
      };
    }

    // Lọc bỏ các flashcard đã tồn tại (phòng trường hợp user từng học lẻ trước đó)
    const existingCardRows = await FlashcardProgress.findAll({
      where: {
        user_id: userId,
        flashcard_id: flashcards.map(f => f.id)
      },
      attributes: ['flashcard_id'],
      raw: true
    });
    const existingCardIds = new Set(existingCardRows.map(r => r.flashcard_id));
    const missingFlashcards = flashcards.filter(f => !existingCardIds.has(f.id));

    if (missingFlashcards.length === 0) {
      return {
        success: false,
        alreadyExists: true,
        statusCode: 409,
        message: "Đã có bộ từ vựng trong danh sách của bạn"
      };
    }

    // Tạo progress cho các flashcards chưa có trong danh sách của user
    const progressData = missingFlashcards.map(flashcard => ({
      user_id: userId,
      flashcard_id: flashcard.id,
      vocabulary_set_id: vocabularySetId,
      status: 'learning',
      mastery_level: 0,
      review_count: 0,
      correct_count: 0,
      incorrect_count: 0,
      last_reviewed: new Date(),
      next_review: new Date(Date.now() + 60 * 60 * 1000) // 1 giờ
    }));

    await FlashcardProgress.bulkCreate(progressData, {
      ignoreDuplicates: true
    });

    return {
      success: true,
      message: "Đã bắt đầu học bộ từ vựng"
    };
  } catch (error) {
    console.error("Error starting learning vocabulary set:", error);
    return {
      success: false,
      message: "Lỗi khi bắt đầu học bộ từ vựng"
    };
  }
};

// Lấy trạng thái học tập của flashcards trong một bộ từ vựng
export const getFlashcardProgressByVocabularySetService = async (userId, vocabularySetId) => {
  try {
    const progressData = await FlashcardProgress.findAll({
      where: {
        user_id: userId,
        vocabulary_set_id: vocabularySetId
      },
      attributes: ['flashcard_id', 'status', 'mastery_level'],
      raw: true
    });

    // Tạo map để dễ tra cứu
    const progressMap = {};
    progressData.forEach(progress => {
      progressMap[progress.flashcard_id] = {
        status: progress.status,
        mastery_level: progress.mastery_level
      };
    });

    return {
      success: true,
      data: progressMap
    };
  } catch (error) {
    console.error("Error getting flashcard progress by vocabulary set:", error);
    return {
      success: false,
      message: "Lỗi khi lấy trạng thái học tập"
    };
  }
};
