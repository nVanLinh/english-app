import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dotenv from 'dotenv';
import sequelize from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function main() {
  try {
    await sequelize.authenticate();

    const [beforeCount] = await sequelize.query('SELECT COUNT(*)::int AS cnt FROM flashcard_progress');
    console.log('Before deduplication count:', beforeCount[0].cnt);

    // Giữ lại 1 bản ghi tốt nhất cho mỗi cặp (user_id, flashcard_id):
    // ưu tiên status = 'learned', mastery_level cao nhất, review_count cao nhất, id mới nhất
    const [, delMeta] = await sequelize.query(`
      WITH ranked AS (
        SELECT
          id,
          ROW_NUMBER() OVER (
            PARTITION BY user_id, flashcard_id
            ORDER BY
              CASE status WHEN 'learned' THEN 1 WHEN 'review' THEN 2 ELSE 3 END ASC,
              mastery_level DESC,
              review_count DESC,
              updated_at DESC,
              id DESC
          ) AS rn
        FROM flashcard_progress
      )
      DELETE FROM flashcard_progress
      WHERE id IN (SELECT id FROM ranked WHERE rn > 1);
    `);

    const [afterCount] = await sequelize.query('SELECT COUNT(*)::int AS cnt FROM flashcard_progress');
    console.log('After deduplication count:', afterCount[0].cnt, 'Deleted:', delMeta?.rowCount ?? beforeCount[0].cnt - afterCount[0].cnt);

    await sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_constraint
          WHERE conname = 'flashcard_progress_user_flashcard_unique'
            AND conrelid = 'flashcard_progress'::regclass
        ) THEN
          ALTER TABLE flashcard_progress
          ADD CONSTRAINT flashcard_progress_user_flashcard_unique UNIQUE (user_id, flashcard_id);
        END IF;
      END $$;
    `);

    console.log('✅ Added UNIQUE (user_id, flashcard_id) constraint on flashcard_progress.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error fixing flashcard_progress:', err);
    process.exit(1);
  }
}

main();
