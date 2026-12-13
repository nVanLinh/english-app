import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

export const VocabularySet = sequelize.define(
  "VocabularySet",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    total_words: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "vocabulary_sets",
    timestamps: true,
    underscored: true,
  }
);