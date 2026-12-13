// models/ExerciseAnswer.js
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ExerciseAnswer = sequelize.define(
  "ExerciseAnswer",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    question_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    answer_text: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_correct: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    score: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    review_status: {
      type: DataTypes.STRING(20),
      defaultValue: 'auto_graded',
    },
    submitted_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "exercise_answers",
    timestamps: false,
  }
);

export default ExerciseAnswer;
