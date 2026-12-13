import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Lesson = sequelize.define("Lesson", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  video_url: {
    type: DataTypes.TEXT,
  },
  content: {
    type: DataTypes.TEXT,
  },
  sort_order: {
    type: DataTypes.INTEGER,
    comment: 'Thứ tự sắp xếp bài học trong khóa học'
  },
  skill: {
    type: DataTypes.STRING(20),
    defaultValue: 'general'
  },
}, {
  tableName: "lessons",
  timestamps: true,
  underscored: true,
});

export default Lesson;