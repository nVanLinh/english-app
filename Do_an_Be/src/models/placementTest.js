import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const PlacementTest = sequelize.define('PlacementTest', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    total_questions: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    time_limit: {
        type: DataTypes.INTEGER,
        defaultValue: 30,
        allowNull: false
    },
    passing_score: {
        type: DataTypes.INTEGER,
        defaultValue: 70,
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: true
    },
    video_url: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'placement_tests',
    timestamps: true,
    underscored: true,
});

export default PlacementTest;
