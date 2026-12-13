import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Exercise = sequelize.define("Exercise", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  lesson_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM("multiple_choice", "fill_blank", "writing", "listening"),
    allowNull: false,
  },
  skill: {
    type: DataTypes.STRING(20),
    defaultValue: 'general',
  },
  video_url: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: "exercises",
  timestamps: true,
  underscored: true,
});

export default Exercise;