import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const FlashcardProgress = sequelize.define(
  "FlashcardProgress",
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
    flashcard_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    vocabulary_set_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('learning', 'learned', 'review'),
      defaultValue: 'learning',
      allowNull: false,
    },
    mastery_level: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '0: chưa thuộc, 1: đã thuộc, 2: thuộc tốt, 3: thuộc rất tốt'
    },
    review_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    correct_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    incorrect_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    last_reviewed: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    next_review: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "flashcard_progress",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["user_id", "flashcard_id"],
      },
    ],
  }
);

export default FlashcardProgress;
