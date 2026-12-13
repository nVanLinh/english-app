import { Op, QueryTypes } from "sequelize";
import Flashcard from "../models/flashcards.js";
import sequelize from "../config/database.js";
import { VocabularySet } from "../models/vocabularySet.js";
import XLSX from 'xlsx';

// Mapping loại từ: tiếng Anh -> tiếng Việt
const wordTypeToVietnamese = {
  'noun': 'Danh từ',
  'verb': 'Động từ',
  'adjective': 'Tính từ',
  'adverb': 'Trạng từ',
  'pronoun': 'Đại từ',
  'preposition': 'Giới từ',
  'conjunction': 'Liên từ',
  'interjection': 'Thán từ'
};

// Mapping loại từ: tiếng Việt -> tiếng Anh
const wordTypeToEnglish = {
  'danh từ': 'noun',
  'động từ': 'verb',
  'tính từ': 'adjective',
  'trạng từ': 'adverb',
  'đại từ': 'pronoun',
  'giới từ': 'preposition',
  'liên từ': 'conjunction',
  'thán từ': 'interjection'
};

// Helper function to normalize word type (handle both Vietnamese and English, case-insensitive)
const normalizeWordType = (input) => {
  if (!input) return null;

  const normalized = input.toString().trim().toLowerCase();

  // First check if it's Vietnamese
  if (wordTypeToEnglish[normalized]) {
    return wordTypeToEnglish[normalized];
  }

  // Then check if it's already in English (case-insensitive)
  if (wordTypeToVietnamese[normalized]) {
    return normalized;
  }

  // If not found in either mapping, return as-is (might be a typo, but we'll keep it)
  return normalized;
};

export const getFlashcardsService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const replacements = {};

      // --- Điều kiện where ---
      let whereClause = "WHERE 1=1";

      if (query.word) {
        whereClause += ` AND f.word ILIKE :word`;
        replacements.word = `%${query.word.trim()}%`;
      }

      if (query.vocabulary_set_id) {
        whereClause += " AND f.vocabulary_set_id = :vocabulary_set_id";
        replacements.vocabulary_set_id = query.vocabulary_set_id;
      }

      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 10;
      const offset = (page - 1) * limit;

      replacements.limit = limit;
      replacements.offset = offset;

      const flashcards = await sequelize.query(
        `
        SELECT f.*, vs.title as vocabulary_set_title
        FROM flashcards f 
        JOIN vocabulary_sets vs 
          ON f.vocabulary_set_id = vs.id 
        ${whereClause}
        ORDER BY f.updated_at DESC
        LIMIT :limit OFFSET :offset
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const countResult = await sequelize.query(
        `
        SELECT COUNT(*) AS count
        FROM flashcards f
        JOIN vocabulary_sets vs ON f.vocabulary_set_id = vs.id
        ${whereClause}
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      const count = parseInt(countResult[0]?.count || 0, 10);

      resolve({
        status: "OK",
        data: {
          data: flashcards,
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
        status: 'err'
      })
    }
  })
}

export const getFlashcardByIdService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const flashcard = await Flashcard.findByPk(id);
      if (flashcard) {
        resolve({
          status: 'OK',
          data: flashcard
        });
      } else {
        return reject({
          status: 'NOT_FOUND',
          message: 'Từ vựng không tồn tại'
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

export const getFlashcardsByVocabularySetIdService = async (vocabulary_set_id) => {
  try {
    const results = await sequelize.query(
      `
      SELECT f.*, vs.title AS "titleVocabularySet"
      FROM flashcards f
      JOIN vocabulary_sets vs
        ON vs.id = f.vocabulary_set_id
      WHERE f.vocabulary_set_id = :vocabulary_set_id
      `,
      {
        replacements: { vocabulary_set_id },
        type: QueryTypes.SELECT,
      }
    );

    return {
      status: "OK",
      data: results,
    };
  } catch (error) {
    return {
      status: "err",
      message: error.message,
    };
  }
};

export const createFlashcardService = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (data.vocabulary_set_id && data.word) {
        const isCheckExist = await Flashcard.findOne({
          where: {
            word: data.word,
            vocabulary_set_id: data.vocabulary_set_id
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại từ này trong bộ tự vựng',
            status: 'err'
          });
        }
      }

      const newFlashcard = await Flashcard.create(data);
      if (data.vocabulary_set_id) {
        const set = await VocabularySet.findByPk(data.vocabulary_set_id);
        if (set) {
          const totalWords = await Flashcard.count({
            where: { vocabulary_set_id: data.vocabulary_set_id }
          });
          await set.update({ total_words: totalWords });
        }
      }

      resolve({
        status: 'OK',
        message: 'Tạo từ vựng thành công',
        data: newFlashcard
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const updateFlashcardService = async (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const flashcard = await Flashcard.findByPk(id);
      if (!flashcard) {
        return reject({
          message: 'Không tìm thấy từ vựng',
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

      const vocabularySetIdToCheck = data.vocabulary_set_id ?? flashcard.vocabulary_set_id;
      const wordToCheck = data.word ?? flashcard.word;

      if (vocabularySetIdToCheck && wordToCheck) {
        const isCheckExist = await Flashcard.findOne({
          where: {
            id: { [Op.ne]: id },
            word: wordToCheck,
            vocabulary_set_id: vocabularySetIdToCheck
          }
        });
        if (isCheckExist) {
          return reject({
            message: 'Đã tồn tại từ này trong bộ từ vựng',
            status: 'err'
          });
        }
      }

      await flashcard.update(data);
      resolve({
        status: 'OK',
        message: 'Cập nhật từ vựng thành công',
        data: flashcard
      });
    } catch (error) {
      return reject({
        message: error.message,
        status: 'err'
      });
    }
  });
}

export const deleteFlashcardService = async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const flashcard = await Flashcard.findByPk(id);
      if (!flashcard) {
        return reject({
          message: 'Không tìm thấy từ vựng',
          status: 'NOT_FOUND'
        });
      }

      // Lưu vocabulary_set_id trước khi xóa để cập nhật total_words
      const vocabularySetId = flashcard.vocabulary_set_id;

      await flashcard.destroy();

      // Cập nhật total_words của vocabulary set sau khi xóa
      if (vocabularySetId) {
        const set = await VocabularySet.findByPk(vocabularySetId);
        if (set) {
          const totalWords = await Flashcard.count({
            where: { vocabulary_set_id: vocabularySetId }
          });
          await set.update({ total_words: totalWords });
        }
      }

      resolve({
        status: 'OK',
        message: 'Xóa từ vựng thành công'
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
export const exportFlashcardsToExcelService = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const replacements = {};

      // Build where clause
      let whereClause = "WHERE 1=1";

      if (query.word) {
        whereClause += ` AND f.word ILIKE :word`;
        replacements.word = `%${query.word.trim()}%`;
      }

      if (query.vocabulary_set_id) {
        whereClause += " AND f.vocabulary_set_id = :vocabulary_set_id";
        replacements.vocabulary_set_id = query.vocabulary_set_id;
      }

      // Get all flashcards with vocabulary set info
      const flashcards = await sequelize.query(
        `
        SELECT 
          f.word as "Từ vựng",
          f.phonetic as "Phiên âm",
          f.word_type as "Loại từ",
          f.definition as "Định nghĩa",
          f.example_sentence as "Ví dụ",
          f.example_translation as "Dịch nghĩa ví dụ",
          f.image_url as "Hình ảnh",
          -- f.audio_url as "Âm thanh", -- Đã comment phần âm thanh
          vs.title as "Bộ từ vựng"
        FROM flashcards f 
        JOIN vocabulary_sets vs 
          ON f.vocabulary_set_id = vs.id 
        ${whereClause}
        ORDER BY f.updated_at DESC
        `,
        {
          replacements,
          type: QueryTypes.SELECT,
        }
      );

      if (flashcards.length === 0) {
        return reject({
          message: 'Không có dữ liệu flashcard để xuất',
          status: 'err'
        });
      }

      // Convert word_type from English to Vietnamese for export
      const flashcardsForExport = flashcards.map(flashcard => {
        const { 'Âm thanh': audio, ...rest } = flashcard; // Loại bỏ cột "Âm thanh" nếu có
        return {
          ...rest,
          'Loại từ': flashcard['Loại từ']
            ? (wordTypeToVietnamese[flashcard['Loại từ'].toLowerCase()] || flashcard['Loại từ'])
            : null
        };
      });

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(flashcardsForExport);

      // Set column widths
      const columnWidths = [
        { wch: 20 }, // Từ vựng
        { wch: 15 }, // Phiên âm
        { wch: 15 }, // Loại từ
        { wch: 20 }, // Định nghĩa
        { wch: 50 }, // Ví dụ
        { wch: 50 }, // Dịch nghĩa ví dụ
        { wch: 30 }, // Hình ảnh
        // { wch: 30 }, // Âm thanh - Đã comment phần âm thanh
        { wch: 25 }  // Bộ từ vựng
      ];
      worksheet['!cols'] = columnWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Flashcards');

      // Generate buffer
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      const filename = `flashcards_export_${new Date().toISOString().split('T')[0]}.xlsx`;

      resolve({
        status: 'OK',
        data: buffer,
        filename: filename,
        message: `Xuất thành công ${flashcards.length} flashcard`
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
export const importFlashcardsFromExcelService = async (fileBuffer) => {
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

      // Map danh sách bộ từ vựng
      const vocabularySets = await sequelize.query(
        'SELECT id, title FROM vocabulary_sets',
        { type: QueryTypes.SELECT }
      );
      const vocabularySetMap = Object.fromEntries(
        vocabularySets.map(vs => [vs.title.toLowerCase(), vs.id])
      );

      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        const rowNumber = i + 2; // +2 because Excel starts from 1 and we have header

        try {
          // Validate required fields
          if (!row['Từ vựng'] || !row['Định nghĩa'] || !row['Bộ từ vựng']) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Thiếu thông tin bắt buộc (Từ vựng, Định nghĩa, Bộ từ vựng)`);
            continue;
          }

          // Find vocabulary set ID
          const vocabularySetTitle = row['Bộ từ vựng'].toString().trim();
          const vocabularySetId = vocabularySetMap[vocabularySetTitle.toLowerCase()];

          if (!vocabularySetId) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Không tìm thấy bộ từ vựng "${vocabularySetTitle}"`);
            continue;
          }

          // Check if flashcard already exists
          const existingFlashcard = await Flashcard.findOne({
            where: {
              word: row['Từ vựng'].toString().trim(),
              vocabulary_set_id: vocabularySetId
            }
          });

          if (existingFlashcard) {
            results.failed++;
            results.errors.push(`Dòng ${rowNumber}: Từ vựng "${row['Từ vựng']}" đã tồn tại trong bộ từ vựng "${vocabularySetTitle}"`);
            continue;
          }

          // Convert word_type from Vietnamese to English (case-insensitive)
          // Supports: "Danh từ", "DANH TỪ", "danh từ", "noun", "NOUN", "Noun"
          const wordType = normalizeWordType(row['Loại từ']);

          // Create new flashcard
          await Flashcard.create({
            vocabulary_set_id: vocabularySetId,
            word: row['Từ vựng'].toString().trim(),
            phonetic: row['Phiên âm'] ? row['Phiên âm'].toString().trim() : null,
            word_type: wordType,
            definition: row['Định nghĩa'].toString().trim(),
            example_sentence: row['Ví dụ'] ? row['Ví dụ'].toString().trim() : null,
            example_translation: row['Dịch nghĩa ví dụ'] ? row['Dịch nghĩa ví dụ'].toString().trim() : null,
            image_url: row['Hình ảnh'] ? row['Hình ảnh'].toString().trim() : null,
            // audio_url: row['Âm thanh'] ? row['Âm thanh'].toString().trim() : null // Đã comment phần âm thanh
          });

          // Update vocabulary set total words count
          const totalWords = await Flashcard.count({
            where: { vocabulary_set_id: vocabularySetId }
          });
          await VocabularySet.update(
            { total_words: totalWords },
            { where: { id: vocabularySetId } }
          );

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
}
