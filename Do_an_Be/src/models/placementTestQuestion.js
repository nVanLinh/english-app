import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const PlacementTestQuestion = sequelize.define('PlacementTestQuestion', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    placement_test_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    question_text: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    options: {
        type: DataTypes.JSONB,
        allowNull: true
    },
    correct_answer: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    explanation: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    order_index: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
    },
    skill: {
        type: DataTypes.ENUM('listening', 'reading', 'writing'),
        allowNull: false,
        defaultValue: 'reading'
    },
    question_type: {
        type: DataTypes.ENUM('multiple_choice', 'fill_blank', 'writing'),
        allowNull: false,
        defaultValue: 'multiple_choice'
    },
    reading_passage: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    max_words: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 200
    }
}, {
    tableName: 'placement_test_questions',
    timestamps: true,
    underscored: true,
});

export default PlacementTestQuestion;
