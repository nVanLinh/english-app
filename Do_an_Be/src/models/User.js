import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true, // SERIAL
        primaryKey: true
    },
    fullname: {
        type: DataTypes.STRING(100),
    },
    username: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM('user', 'admin'),
        defaultValue: 'user'
    },
    // reset_token: {
    //     type: DataTypes.STRING(255),
    //     allowNull: true
    // },
    // reset_token_expire: {
    //     type: DataTypes.DATE,
    //     allowNull: true
    // },
    last_login: {
        type: DataTypes.DATE,
        allowNull: true
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    level: {
        type: DataTypes.ENUM("a1", "a2", "b1", "b2"),
    },
}, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
});

export default User;