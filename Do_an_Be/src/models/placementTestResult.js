import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const PlacementTestResult = sequelize.define('PlacementTestResult', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    placement_test_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    score: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    total_questions: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    correct_answers: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    time_taken: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    determined_level: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    answers: {
        type: DataTypes.JSONB,
        allowNull: true
    },
    skill_scores: {
        type: DataTypes.JSONB,
        allowNull: true
    },
    writing_answer: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    writing_score: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: true
    },
    writing_feedback: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    review_status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'auto_graded'
    },
    completed_at: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    tableName: 'placement_test_results',
    timestamps: true,
    underscored: true,
});

export default PlacementTestResult;
