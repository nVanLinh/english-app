// models/Flashcard.js
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Flashcard = sequelize.define(
  "Flashcard",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    vocabulary_set_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    word: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    phonetic: {
      type: DataTypes.STRING(100),
    },
    word_type: {
      type: DataTypes.STRING(50),
    },
    definition: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    example_sentence: {
      type: DataTypes.TEXT,
    },
    example_translation: {
      type: DataTypes.TEXT,
    },
    image_url: {
      type: DataTypes.TEXT,
    },
    audio_url: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: "flashcards",
    timestamps: true,
    underscored: true
  }
);

export default Flashcard;
