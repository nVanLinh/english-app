import { Op, QueryTypes } from "sequelize";
import ExerciseQuestion from "../models/exerciseQuestions.js";
import sequelize from "../config/database.js";
import * as XLSX from 'xlsx';

// Mapping dạng bài: tiếng Anh -> tiếng Việt
const exerciseTypeToVietnamese = {
  'multiple_choice': 'Trắc nghiệm',
  'fill_blank': 'Điền vào chỗ trống',
  'listening': 'Nghe hiểu',
  'writing': 'Viết đoạn văn'
};

// Mapping dạng bài: tiếng Việt -> tiếng Anh
const exerciseTypeToEnglish = {
  'trắc nghiệm': 'multiple_choice',
  'điền vào chỗ trống': 'fill_blank',
  'điền chỗ trống': 'fill_blank',
  'nghe hiểu': 'listening',
  'viết đoạn văn': 'writing',
  'viết': 'writing'
};

// Helper function to normalize exercise type (handle both Vietnamese and English, case-insensitive)
const normalizeExerciseType = (input) => {
  if (!input) return 'multiple_choice'; // default
  
  const normalized = input.toString().trim().toLowerCase();
  
  // First check if it's Vietnamese
  if (exerciseTypeToEnglish[normalized]) {
    return exerciseTypeToEnglish[normalized];
  }
  
  // Then check if it's already in English (case-insensitive)
  if (exerciseTypeToVietnamese[normalized]) {
    return normalized;
  }
  
  // If not found in either mapping, return as-is (might be a typo, but we'll keep it)
  return normalized;
};

export const getAllExerciseQuestionsService = (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      let whereClause = "WHERE 1=1"; // mặc định true
      let replacements = { limit, offset };

      // Lọc theo tiêu đề câu hỏi
      if (query.title) {
        whereClause += ` AND eq.question_text ILIKE :title`;
        replacements.title = `%${query.title.trim()}%`;
      }

      // Lọc theo bài tập (exercise_id)
      if (query.exerciseId) {
        whereClause += ` AND eq.exercise_id = :exercise_id`;
        replacements.exercise_id = query.exerciseId;
      }

      // Query dữ liệu exercise questions - Sắp xếp theo question_order ASC (cho học viên) hoặc updated_at DESC (cho admin)
      const rows = await sequelize.query(
        `
        SELECT 
          eq.*,
          e.title AS exercise_title
        FROM exercise_questions eq
        JOIN exercises e ON eq.exercise_id = e.id
        ${whereClause}
        ORDER BY eq.updated_at DESC
        LIMIT :limit OFFSET :offset
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      // Query tổng số bản ghi
      const countResult = await sequelize.query(
        `
        SELECT COUNT(*)::int AS count
        FROM exercise_questions eq
        JOIN exercises e ON eq.exercise_id = e.id
        ${whereClause}
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const count = countResult[0]?.count || 0;

      resolve({
        status: "OK",
        data: {
          data: rows,
          pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
          },
        },
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: "err",
      });
    }
  });
};

export const getExerciseQuestionByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exerciseQuestions = await ExerciseQuestion.findByPk(id);
      if (exerciseQuestions) {
        resolve({
          status: 'OK',
          data: exerciseQuestions
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Câu hỏi bài tập không tồn tại'
        });
      }
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const createExerciseQuestionService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.exercise_id && data.question_text && data.correct_answer) {
        const isCheckExist = await ExerciseQuestion.findOne({
          where: {
            exercise_id: data.exercise_id,
            question_text: data.question_text
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại câu hỏi này trong bài tập',
            status: 'err'
          });
        }
      }
      const newQuestion = await ExerciseQuestion.create(data);
      resolve({
        status: 'OK',
        message: 'Tạo câu hỏi thành công',
        data: newQuestion
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updateExerciseQuestionService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exerciseQuestions = await ExerciseQuestion.findByPk(id);
      if (!exerciseQuestions) {
        return reject({
          message: 'Không tìm thấy câu hỏi bài tập',
          status: 'NOT_FOUND'
        });
      }

      // Nếu không có gì để update
      if (Object.keys(data).length === 0) {
        return reject({
          message: "Không có dữ liệu để cập nhật",
          status: "err",
        });
      }

      const exerciseIdToCheck = data.exercise_id ?? exerciseQuestions.exercise_id;
      const questionToCheck = data.question_text ?? exerciseQuestions.question_text;

      if (exerciseIdToCheck && questionToCheck) {
        const isCheckExist = await ExerciseQuestion.findOne({
          where: {
            id: { [Op.ne]: id },
            question_text: questionToCheck,
            exercise_id: exerciseIdToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại câu hỏi này trong bài tập',
            status: 'err'
          });
        }
      }

      await exerciseQuestions.update(data);
      resolve({
        status: 'OK',
        message: 'Cập nhật câu hỏi thành công',
        data: exerciseQuestions
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deleteExerciseQuestionService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const exerciseQuestions = await ExerciseQuestion.findByPk(id);
      if (!exerciseQuestions) {
        return reject({
          message: 'Không tìm thấy câu hỏi bài tập',
          status: 'NOT_FOUND'
        });
      }

      await exerciseQuestions.destroy();
      resolve({
        status: 'OK',
        message: 'Xóa câu hỏi bài tập thành công'
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

// Export Excel service
export const exportExerciseQuestionsToExcelService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Xây dựng WHERE clause dựa trên query parameters
      let whereClause = "WHERE 1=1";
      let replacements = {};

      // Lọc theo tiêu đề câu hỏi
      if (query.title) {
        whereClause += ` AND eq.question_text ILIKE :title`;
        replacements.title = `%${query.title.trim()}%`;
      }

      // Lọc theo bài tập (exercise_id)
      if (query.exerciseId) {
        whereClause += ` AND eq.exercise_id = :exercise_id`;
        replacements.exercise_id = query.exerciseId;
      }

      // Lấy dữ liệu với điều kiện lọc
      const allData = await sequelize.query(
        `
        SELECT 
          eq.id,
          eq.question_text,
          e.title AS exercise_title,
          eq.options,
          eq.correct_answer,
          eq.explanation,
          eq.type,
          eq.audio_url,
          eq.question_order,
          eq.created_at,
          eq.updated_at
        FROM exercise_questions eq
        JOIN exercises e ON eq.exercise_id = e.id
        ${whereClause}
        ORDER BY eq.question_order ASC, eq.updated_at DESC
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      // Chuẩn bị dữ liệu cho Excel
      let excelData = [];

      if (allData && allData.length > 0) {
        excelData = allData.map((item, index) => {
          // Convert options array/object to pipe-separated format (avoiding commas in option text)
          let optionsString = '';
          if (item.options && typeof item.options === 'object') {
            const optionsArray = Array.isArray(item.options) ? item.options : Object.values(item.options);
            optionsString = optionsArray.join(' | ');
          }

          return {
            'STT': index + 1,
            'Câu hỏi': item.question_text || '',
            'Thứ tự': item.question_order || '',
            'Bài tập': item.exercise_title || '',
            'Tùy chọn': optionsString,
            'Đáp án': item.correct_answer || '',
            'Giải thích đáp án': item.explanation || '',
            'Dạng bài': item.type ? (exerciseTypeToVietnamese[item.type] || item.type) : 'Trắc nghiệm',
            // 'Audio URL': item.audio_url || ''
          };
        });
      } else {
        // Nếu không có dữ liệu, tạo một dòng trống để file Excel vẫn có cấu trúc
        excelData = [{
          'STT': '',
          'Câu hỏi': 'Không có dữ liệu',
          'Thứ tự': '',
          'Bài tập': '',
          'Tùy chọn': '',
          'Đáp án': '',
          'Giải thích đáp án': '',
          'Dạng bài': '',
          // 'Audio URL': ''
        }];
      }

      // Tạo workbook và worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(excelData);

      // Đặt độ rộng cột
      const columnWidths = [
        { wch: 5 },   // STT
        { wch: 40 },  // Câu hỏi
        { wch: 8 },  // Thứ tự
        { wch: 30 },  // Bài tập
        { wch: 40 },  // Tùy chọn
        { wch: 8 },  // Đáp án
        { wch: 40 },  // Giải thích đáp án
        { wch: 15 },  // Dạng bài
        // { wch: 30 }   // Audio URL
      ];
      worksheet['!cols'] = columnWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions');

      // Tạo buffer từ workbook với options cụ thể
      const buffer = XLSX.write(workbook, {
        type: 'buffer',
        bookType: 'xlsx',
        compression: true
      });

      // Tạo tên file với thông tin lọc
      let filename = `danh_sach_cau_hoi_${new Date().toISOString().split('T')[0]}`;

      // Thêm thông tin lọc vào tên file
      if (query.title) {
        const titleShort = query.title.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_');
        filename += `_${titleShort}`;
      }
      if (query.exerciseId) {
        filename += `_baitap_${query.exerciseId}`;
      }
      if (query.type) {
        filename += `_${query.type}`;
      }

      filename += '.xlsx';

      resolve({
        status: 'OK',
        data: buffer,
        filename: filename
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

// Import Excel service
export const importExerciseQuestionsFromExcelService = async (fileBuffer) => {
  return new Promise(async (resolve, reject) => {
    try {
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: null,
        blankrows: false
      });

      console.log('Excel data length:', jsonData.length);
      if (jsonData.length === 0) {
        return reject({
          message: 'File Excel không có dữ liệu',
          status: 'err'
        });
      }

      const results = { success: 0, failed: 0, errors: [] };

      // Map danh sách bài tập
      const exercises = await sequelize.query(
        'SELECT id, title FROM exercises',
        { type: QueryTypes.SELECT }
      );
      const exerciseMap = Object.fromEntries(
        exercises.map(ex => [ex.title.toLowerCase(), ex.id])
      );

      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        const rowNumber = i + 2;

        try {
          // Bỏ qua dòng trống
          const hasData = Object.values(row).some(v => v && v.toString().trim() !== '');
          if (!hasData) continue;

          // Kiểm tra bắt buộc
          if (!row['Câu hỏi'] || !row['Bài tập'] || !row['Đáp án']) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Thiếu thông tin bắt buộc (Câu hỏi, Bài tập, Đáp án)`);
            continue;
          }

          // Tìm exercise_id
          const exerciseTitle = row['Bài tập'].toString().trim();
          const exerciseId = exerciseMap[exerciseTitle.toLowerCase()];
          if (!exerciseId) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Không tìm thấy bài tập "${exerciseTitle}"`);
            continue;
          }

          // ✅ Xử lý "Tùy chọn" — chuẩn hóa input
          let options = null;
          if (row['Tùy chọn']) {
            const optionsString = row['Tùy chọn'].toString().trim();

            try {
              // Nếu nhập đúng JSON (["Red","Blue"])
              const parsed = JSON.parse(optionsString);
              if (Array.isArray(parsed)) {
                options = parsed.map(i => i.toString().trim());
              } else if (typeof parsed === 'object') {
                options = Object.values(parsed).map(i => i.toString().trim());
              }
            } catch {
              // Ưu tiên tách bằng dấu | để không đụng dấu phẩy trong câu tiếng Anh; fallback xuống dòng / dấu phẩy
              const separatorRegex = optionsString.includes('|')
                ? /\r?\n|\|/
                : optionsString.includes('\n')
                ? /\r?\n/
                : /,\s*/;

              const items = optionsString
                .split(separatorRegex)
                .map(i => i.trim())
                .filter(i => i.length > 0);

              options = items.length > 0 ? items : null;
            }
          }

          // Convert "Dạng bài" from Vietnamese to English (case-insensitive)
          // Supports: "Trắc nghiệm", "TRẮC NGHIỆM", "trắc nghiệm", "multiple_choice", "MULTIPLE_CHOICE", "Multiple_Choice"
          const typeInput = row['Dạng bài'] ? row['Dạng bài'].toString().trim() : 'multiple_choice';
          const type = normalizeExerciseType(typeInput);
          
          // Validate type
          const validTypes = ['multiple_choice', 'fill_blank'];
          if (!validTypes.includes(type)) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Dạng bài không hợp lệ "${typeInput}". Chỉ hỗ trợ: Trắc nghiệm, Điền vào chỗ trống (hoặc multiple_choice, fill_blank)`);
            continue;
          }

          // Kiểm tra trùng lặp
          const exists = await ExerciseQuestion.findOne({
            where: {
              exercise_id: exerciseId,
              question_text: row['Câu hỏi'].toString().trim()
            }
          });
          if (exists) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Câu hỏi đã tồn tại trong bài tập "${exerciseTitle}"`);
            continue;
          }

          // Tạo mới
          await ExerciseQuestion.create({
            exercise_id: exerciseId,
            question_text: row['Câu hỏi'].toString().trim(),
            correct_answer: row['Đáp án'].toString().trim(),
            explanation: row['Giải thích đáp án'] ? row['Giải thích đáp án'].toString().trim() : null,
            type,
            options,
            // audio_url: row['Audio URL'] ? row['Audio URL'].toString().trim() : null,
            question_order: row['Thứ tự'] ? parseInt(row['Thứ tự']) || 1 : 1
          });

          results.success++;
        } catch (err) {
          results.failed++;
          results.errors.push(`Dòng ${rowNumber}: ${err.message}`);
        }
      }

      resolve({
        status: 'OK',
        message: `Import hoàn thành: ${results.success} thành công, ${results.failed} thất bại`,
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
