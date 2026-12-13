import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const Course = sequelize.define("Course", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false, // NOT NULL
  },
  description: {
    type: DataTypes.TEXT,
  },
  is_free: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  thumbnail_url: {
    type: DataTypes.TEXT,
  },
  tag: {
    type: DataTypes.STRING(50),
  },
  level: {
    type: DataTypes.ENUM("a1", "a2", "b1", "b2"),
  },
  total_lessons: {
    type: DataTypes.INTEGER,
  },
  order_number: {
    type: DataTypes.INTEGER,
  },
}, {
  tableName: "courses",
  timestamps: true,
  underscored: true,
});

export default Course;