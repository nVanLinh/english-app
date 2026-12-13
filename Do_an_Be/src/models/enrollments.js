import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const Enrollment = sequelize.define("Enrollment", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  enrolled_at: {
    type: DataTypes.DATE,
  },
  progress_percent: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
  },
  status: {
    type: DataTypes.ENUM("active", "completed", "cancelled"),
    defaultValue: "active",
  },
  average_score: {
    type: DataTypes.DECIMAL(5, 2),
  },
  evaluation: {
    type: DataTypes.TEXT,
  },
  completed_at: {
    type: DataTypes.DATE,
  }
}, {
  tableName: "enrollments",
  timestamps: false,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ["user_id", "course_id"], // UNIQUE(user_id, course_id)
    }
  ]
});

export default Enrollment;