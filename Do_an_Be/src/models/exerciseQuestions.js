import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ExerciseQuestion = sequelize.define("ExerciseQuestion", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  exercise_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  question_text: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  options: {
    type: DataTypes.JSONB,
    allowNull: true,
  },
  correct_answer: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM("multiple_choice", "fill_blank", "writing", "listening"),
    allowNull: false,
    defaultValue: "multiple_choice",
  },
  max_words: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 200,
  },
  audio_url: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  explanation: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Giải thích đáp án cho câu hỏi'
  },
  question_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: "exercise_questions",
  timestamps: true,
  underscored: true,
});

export default ExerciseQuestion;
