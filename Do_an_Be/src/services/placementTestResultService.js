import PlacementTestResult from '../models/placementTestResult.js';
import PlacementTestQuestion from '../models/placementTestQuestion.js';
import PlacementTest from '../models/placementTest.js';
import User from '../models/user.js';
import { Op, QueryTypes } from 'sequelize';

const determineCefrLevel = (score) => {
  if (score >= 80) return 'b2';
  if (score >= 60) return 'b1';
  if (score >= 40) return 'a2';
  return 'a1';
};

export const createPlacementTestResultService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const { user_id, placement_test_id, answers = {}, time_taken, writing_answer } = data;

      // Lấy tất cả câu hỏi của placement test
      const questions = await PlacementTestQuestion.findAll({
        where: { placement_test_id },
        order: [['order_index', 'ASC'], ['id', 'ASC']]
      });

      if (questions.length === 0) {
        return reject({
          message: 'Không tìm thấy câu hỏi cho bài test này',
          status: 'err'
        });
      }

      let correctAnswers = 0;
      let autoGradedTotal = 0;
      let essayAnswerText = writing_answer || null;
      let hasEssayQuestion = false;

      const skillStats = {
        listening: { correct: 0, total: 0 },
        reading: { correct: 0, total: 0 },
        writing: { correct: 0, total: 0, hasEssay: false, essayAnswer: null },
      };

      const answerDetails = [];

      questions.forEach((question) => {
        const qSkill = question.skill || 'reading';
        const qType = question.question_type || (question.options ? 'multiple_choice' : 'fill_blank');
        const rawUserAnswer = answers[question.id] ?? answers[String(question.id)];
        const userAnswer = rawUserAnswer !== undefined && rawUserAnswer !== null ? rawUserAnswer : '';

        if (qType === 'writing') {
          hasEssayQuestion = true;
          const textVal = (userAnswer || writing_answer || '').toString().trim();
          if (textVal) essayAnswerText = textVal;
          skillStats.writing.hasEssay = true;
          skillStats.writing.essayAnswer = essayAnswerText;

          answerDetails.push({
            question_id: question.id,
            question_text: question.question_text,
            skill: qSkill,
            question_type: qType,
            reading_passage: question.reading_passage || null,
            max_words: question.max_words || 200,
            user_answer: textVal,
            correct_answer: question.correct_answer || null,
            is_correct: null,
            explanation: question.explanation,
          });
          return;
        }

        autoGradedTotal++;
        let isCorrect = false;

        if (question.options && qType === 'multiple_choice') {
          let correctAnswerKey = null;
          let correctAnswerValue = null;

          if (Array.isArray(question.options)) {
            const optionIndex = question.options.findIndex((opt) => opt === question.correct_answer);
            if (optionIndex !== -1) {
              correctAnswerKey = String.fromCharCode(65 + optionIndex);
              correctAnswerValue = question.correct_answer;
            } else if (question.correct_answer) {
              const keyIndex = question.correct_answer.charCodeAt(0) - 65;
              if (keyIndex >= 0 && keyIndex < question.options.length) {
                correctAnswerKey = question.correct_answer;
                correctAnswerValue = question.options[keyIndex];
              }
            }
          } else if (typeof question.options === 'object') {
            if (question.options[question.correct_answer]) {
              correctAnswerKey = question.correct_answer;
              correctAnswerValue = question.options[question.correct_answer];
            } else {
              const entry = Object.entries(question.options).find(([, value]) => value === question.correct_answer);
              if (entry) {
                correctAnswerKey = entry[0];
                correctAnswerValue = entry[1];
              }
            }
          }

          const correctKeys = correctAnswerKey?.toString().split('|').map((ans) => ans.trim().toLowerCase()) || [];
          const correctValues = correctAnswerValue?.toString().split('|').map((ans) => ans.trim().toLowerCase()) || [];
          const normalizedUser = userAnswer.toString().trim().toLowerCase();
          isCorrect = correctKeys.includes(normalizedUser) || correctValues.includes(normalizedUser);
        } else {
          const validAnswers = question.correct_answer?.toString().split('|').map((ans) => ans.trim().toLowerCase()) || [];
          isCorrect = validAnswers.includes(userAnswer.toString().trim().toLowerCase());
        }

        if (isCorrect) {
          correctAnswers++;
        }

        if (skillStats[qSkill]) {
          skillStats[qSkill].total++;
          if (isCorrect) skillStats[qSkill].correct++;
        }

        answerDetails.push({
          question_id: question.id,
          question_text: question.question_text,
          skill: qSkill,
          question_type: qType,
          reading_passage: question.reading_passage || null,
          user_answer: userAnswer,
          correct_answer: question.correct_answer,
          is_correct: isCorrect,
          explanation: question.explanation,
        });
      });

      const score = autoGradedTotal > 0 ? Math.round((correctAnswers / autoGradedTotal) * 100) : 0;
      const determinedLevel = determineCefrLevel(score);

      const skillScores = {
        listening: {
          ...skillStats.listening,
          percent: skillStats.listening.total > 0 ? Math.round((skillStats.listening.correct / skillStats.listening.total) * 100) : null,
        },
        reading: {
          ...skillStats.reading,
          percent: skillStats.reading.total > 0 ? Math.round((skillStats.reading.correct / skillStats.reading.total) * 100) : null,
        },
        writing: {
          ...skillStats.writing,
          percent: skillStats.writing.total > 0 ? Math.round((skillStats.writing.correct / skillStats.writing.total) * 100) : null,
          essay_score: null,
          essay_feedback: null,
        },
      };

      const reviewStatus = hasEssayQuestion && essayAnswerText ? 'pending' : 'auto_graded';

      const testResult = await PlacementTestResult.create({
        user_id,
        placement_test_id,
        score,
        total_questions: autoGradedTotal,
        correct_answers: correctAnswers,
        time_taken,
        determined_level: determinedLevel,
        answers: answerDetails,
        skill_scores: skillScores,
        writing_answer: essayAnswerText,
        review_status: reviewStatus,
        completed_at: new Date(),
      });

      await User.update(
        { level: determinedLevel },
        { where: { id: user_id } }
      );

      resolve({
        status: 'OK',
        message: 'Nộp bài test thành công',
        data: {
          ...testResult.toJSON(),
          answer_details: answerDetails,
        },
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err',
      });
    }
  });
};

export const reviewPlacementTestResultService = async (id, payload) => {
  try {
    const result = await PlacementTestResult.findByPk(id);
    if (!result) {
      return { status: 'NOT_FOUND', message: 'Không tìm thấy kết quả test' };
    }

    const { writing_score, writing_feedback, determined_level } = payload;
    const numericWritingScore = writing_score !== undefined && writing_score !== null ? Number(writing_score) : null;

    // Tính lại điểm tổng hợp nếu có writing_score (thang 0-10 -> quy đổi 0-100, trọng số 75% tự động + 25% viết)
    let updatedScore = result.score;
    const autoPercent = result.total_questions > 0
      ? Math.round((result.correct_answers / result.total_questions) * 100)
      : result.score;

    if (numericWritingScore !== null && !Number.isNaN(numericWritingScore)) {
      const writingPercent = Math.max(0, Math.min(100, Math.round(numericWritingScore * 10)));
      updatedScore = Math.round(autoPercent * 0.75 + writingPercent * 0.25);
    }

    const finalLevel = determined_level && ['a1', 'a2', 'b1', 'b2'].includes(determined_level.toLowerCase())
      ? determined_level.toLowerCase()
      : determineCefrLevel(updatedScore);

    const updatedSkillScores = {
      ...(result.skill_scores || {}),
      writing: {
        ...((result.skill_scores && result.skill_scores.writing) || {}),
        essay_score: numericWritingScore,
        essay_feedback: writing_feedback || null,
      },
    };

    await result.update({
      writing_score: numericWritingScore,
      writing_feedback: writing_feedback || null,
      review_status: 'reviewed',
      score: updatedScore,
      determined_level: finalLevel,
      skill_scores: updatedSkillScores,
    });

    await User.update(
      { level: finalLevel },
      { where: { id: result.user_id } }
    );

    return {
      status: 'OK',
      message: 'Chấm điểm bài viết test đầu vào thành công',
      data: result,
    };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};

export const getPlacementTestResultByUserIdService = async (user_id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const results = await PlacementTestResult.findAll({
        where: { user_id },
        order: [['completed_at', 'DESC']]
      });

      resolve({
        status: 'OK',
        data: results
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

export const getPlacementTestResultByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const result = await PlacementTestResult.findByPk(id);

      if (!result) {
        return reject({
          message: 'Không tìm thấy kết quả test',
          status: 'err'
        });
        return;
      }

      resolve({
        status: 'OK',
        data: result
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
};

// Lấy tất cả placement test results với pagination
export const getAllPlacementTestResultsService = async (query = {}) => {
  try {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const offset = (page - 1) * limit;

    // Build where clause for keyword search
    let whereClause = {};
    if (query.keyword) {
      whereClause = {
        [Op.or]: [
          { '$User.fullname$': { [Op.iLike]: `%${query.keyword}%` } },
          { '$User.email$': { [Op.iLike]: `%${query.keyword}%` } },
          { '$PlacementTest.title$': { [Op.iLike]: `%${query.keyword}%` } }
        ]
      };
    }

    const { rows, count } = await PlacementTestResult.findAndCountAll({
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'fullname', 'email', 'username']
        },
        {
          model: PlacementTest,
          as: 'PlacementTest',
          attributes: ['id', 'title']
        }
      ],
      where: whereClause,
      order: [["completed_at", "DESC"]],
      limit,
      offset,
    });

    return {
      status: "OK",
      data: {
        data: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      }
    };
  } catch (error) {
    return { status: 'err', message: error.message };
  }
};
