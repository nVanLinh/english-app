import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Progress = sequelize.define("Progress", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  lesson_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  progress_percent: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
  },
  last_access: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
},
  {
    tableName: "progress",
    timestamps: false,
    underscored: true,
  }
);

export default Progress;