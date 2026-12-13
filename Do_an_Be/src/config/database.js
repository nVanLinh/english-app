import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
dotenv.config();

const { DB_HOST, DB_USERNAME, DB_PASSWORD, DB_DATABASE, DB_DIALECT, DB_PORT } = process.env;

const sequelize = new Sequelize({
  host: DB_HOST,
  username: DB_USERNAME,
  password: DB_PASSWORD,
  database: DB_DATABASE,
  dialect: DB_DIALECT,
  port: DB_PORT,
  // logging: console.log, // nếu muốn log query
});

export default sequelize;

