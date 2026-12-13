import { Sequelize } from "sequelize";
import * as dotenv from 'dotenv';
import sequelize from "../config/database.js";
import User from "./user.js"
import Course from "./courses.js";
import Lesson from "./lessons.js";
import Exercise from "./excercises.js";
import ExerciseQuestion from "./exerciseQuestions.js";
import Progress from "./progress.js";
import { VocabularySet } from "./vocabularySet.js";
import Flashcard from "./flashcards.js";
import FlashcardProgress from "./flashcardProgress.js";
import ExerciseAnswer from "./exerciseAnswers.js";
import { News } from "./news.js";
import Enrollment from "./enrollments.js";
import PlacementTest from "./placementTest.js";
import PlacementTestQuestion from "./placementTestQuestion.js";
import PlacementTestResult from "./placementTestResult.js";

dotenv.config();

const db = {}
db.Sequelize = Sequelize
db.sequelize = sequelize

db.User = User
db.Course = Course
db.Lesson = Lesson
db.Exercise = Exercise
db.ExerciseQuestion = ExerciseQuestion
db.ExerciseAnswer = ExerciseAnswer
db.Progress = Progress
db.VocabularySet = VocabularySet
db.Flashcard = Flashcard
db.FlashcardProgress = FlashcardProgress
db.News = News
db.Enrollment = Enrollment
db.PlacementTest = PlacementTest
db.PlacementTestQuestion = PlacementTestQuestion
db.PlacementTestResult = PlacementTestResult

// Define associations
// User associations
User.hasMany(Enrollment, { foreignKey: 'user_id', as: 'Enrollments' });
User.hasMany(Progress, { foreignKey: 'user_id', as: 'Progress' });
User.hasMany(ExerciseAnswer, { foreignKey: 'user_id', as: 'ExerciseAnswers' });
User.hasMany(PlacementTestResult, { foreignKey: 'user_id', as: 'PlacementTestResults' });

// Course associations
Course.hasMany(Enrollment, { foreignKey: 'course_id', as: 'Enrollments' });
Course.hasMany(Lesson, { foreignKey: 'course_id', as: 'Lessons' });

// Lesson associations
Lesson.belongsTo(Course, { foreignKey: 'course_id', as: 'Course' });
Lesson.hasMany(Exercise, { foreignKey: 'lesson_id', as: 'Exercises' });

// Exercise associations
Exercise.belongsTo(Lesson, { foreignKey: 'lesson_id', as: 'Lesson' });
Exercise.hasMany(ExerciseAnswer, { foreignKey: 'question_id', as: 'ExerciseAnswers' });

// Enrollment associations
Enrollment.belongsTo(User, { foreignKey: 'user_id', as: 'User' });
Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'Course' });

// Progress associations
Progress.belongsTo(User, { foreignKey: 'user_id', as: 'User' });
Progress.belongsTo(Lesson, { foreignKey: 'lesson_id', as: 'Lesson' });
Progress.belongsTo(Course, { foreignKey: 'course_id', as: 'Course' });

// ExerciseAnswer associations
ExerciseAnswer.belongsTo(User, { foreignKey: 'user_id', as: 'User' });
ExerciseAnswer.belongsTo(Exercise, { foreignKey: 'question_id', as: 'Exercise' });

// PlacementTest associations
PlacementTest.hasMany(PlacementTestQuestion, { foreignKey: 'placement_test_id', as: 'Questions' });
PlacementTest.hasMany(PlacementTestResult, { foreignKey: 'placement_test_id', as: 'Results' });

// PlacementTestQuestion associations
PlacementTestQuestion.belongsTo(PlacementTest, { foreignKey: 'placement_test_id', as: 'PlacementTest' });

// PlacementTestResult associations
PlacementTestResult.belongsTo(User, { foreignKey: 'user_id', as: 'User' });
PlacementTestResult.belongsTo(PlacementTest, { foreignKey: 'placement_test_id', as: 'PlacementTest' });

export default db;
