import sequelize from '../config/database.js';

/**
 * Migration v2:
 * 1. Replace level ('beginner', 'intermediate', 'advanced') -> ('a1', 'a2', 'b1', 'b2')
 * 2. Add 3-skill support (listening, reading, writing) for placement tests & B1 courses
 */
async function runMigration() {
  const t = await sequelize.transaction();
  try {
    console.log('--- Running Migration v2 (CEFR a1/a2/b1/b2 + 3 Skills) ---');

    // 1. Drop old CHECK constraints on level
    await sequelize.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_level_check;`, { transaction: t });
    await sequelize.query(`ALTER TABLE courses DROP CONSTRAINT IF EXISTS courses_level_check;`, { transaction: t });

    // 2. Map existing levels safely
    const mapLevelSql = (tbl, col) => `
      UPDATE ${tbl}
      SET ${col} = CASE
        WHEN LOWER(${col}) = 'beginner' THEN 'a1'
        WHEN LOWER(${col}) = 'intermediate' THEN 'b1'
        WHEN LOWER(${col}) = 'advanced' THEN 'b2'
        WHEN LOWER(${col}) IN ('a1', 'a2', 'b1', 'b2') THEN LOWER(${col})
        ELSE ${col}
      END
      WHERE ${col} IS NOT NULL;
    `;
    await sequelize.query(mapLevelSql('users', 'level'), { transaction: t });
    await sequelize.query(mapLevelSql('courses', 'level'), { transaction: t });
    await sequelize.query(mapLevelSql('placement_test_results', 'determined_level'), { transaction: t });

    // 3. Re-add CHECK constraints for a1, a2, b1, b2
    await sequelize.query(
      `ALTER TABLE users ADD CONSTRAINT users_level_check CHECK (level IS NULL OR level IN ('a1', 'a2', 'b1', 'b2'));`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE courses ADD CONSTRAINT courses_level_check CHECK (level IS NULL OR level IN ('a1', 'a2', 'b1', 'b2'));`,
      { transaction: t }
    );

    // 4. Placement tests: 1 test -> 1 YouTube listening video
    await sequelize.query(
      `ALTER TABLE placement_tests ADD COLUMN IF NOT EXISTS video_url TEXT;`,
      { transaction: t }
    );

    // 5. Placement test questions: skill, question_type, reading_passage, nullable correct_answer
    await sequelize.query(
      `ALTER TABLE placement_test_questions ADD COLUMN IF NOT EXISTS skill VARCHAR(20) NOT NULL DEFAULT 'reading';`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions ADD COLUMN IF NOT EXISTS question_type VARCHAR(30) NOT NULL DEFAULT 'multiple_choice';`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions ADD COLUMN IF NOT EXISTS reading_passage TEXT;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions ADD COLUMN IF NOT EXISTS max_words INTEGER DEFAULT 200;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions ALTER COLUMN correct_answer DROP NOT NULL;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions DROP CONSTRAINT IF EXISTS placement_test_questions_skill_check;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions ADD CONSTRAINT placement_test_questions_skill_check CHECK (skill IN ('listening', 'reading', 'writing'));`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions DROP CONSTRAINT IF EXISTS placement_test_questions_type_check;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_questions ADD CONSTRAINT placement_test_questions_type_check CHECK (question_type IN ('multiple_choice', 'fill_blank', 'writing'));`,
      { transaction: t }
    );

    // 6. Placement test results: writing answer, manual grading fields, skill_scores JSONB
    await sequelize.query(
      `ALTER TABLE placement_test_results ADD COLUMN IF NOT EXISTS skill_scores JSONB;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_results ADD COLUMN IF NOT EXISTS writing_answer TEXT;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_results ADD COLUMN IF NOT EXISTS writing_score DECIMAL(4,2);`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_results ADD COLUMN IF NOT EXISTS writing_feedback TEXT;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE placement_test_results ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) NOT NULL DEFAULT 'auto_graded';`,
      { transaction: t }
    );

    // 7. Lessons, exercises, exercise_questions, exercise_answers for 3-skill B1 courses
    await sequelize.query(
      `ALTER TABLE lessons ADD COLUMN IF NOT EXISTS skill VARCHAR(20) DEFAULT 'general';`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercises ADD COLUMN IF NOT EXISTS skill VARCHAR(20) DEFAULT 'general';`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercises ADD COLUMN IF NOT EXISTS video_url TEXT;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercise_questions ADD COLUMN IF NOT EXISTS max_words INTEGER DEFAULT 200;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercise_questions ALTER COLUMN correct_answer DROP NOT NULL;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercise_answers ADD COLUMN IF NOT EXISTS score DECIMAL(4,2);`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercise_answers ADD COLUMN IF NOT EXISTS feedback TEXT;`,
      { transaction: t }
    );
    await sequelize.query(
      `ALTER TABLE exercise_answers ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) DEFAULT 'auto_graded';`,
      { transaction: t }
    );

    await t.commit();
    console.log('✅ Migration v2 completed successfully!');
  } catch (err) {
    await t.rollback();
    console.error('❌ Migration v2 failed:', err);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

runMigration();
