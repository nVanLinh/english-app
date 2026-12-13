import enrollmentRoutes from "./enrollmentRoutes.js";
import userRoutes from "./userRoutes.js";
import coursesRoutes from "./courseRoutes.js"
import lessonsRoutes from "./lessonRoutes.js"
import exercisesRoutes from "./exerciseRoutes.js"
import exerciseQuestionRoutes from "./exerciseQuestionRoutes.js"
import progressRoutes from "./progressRoutes.js"
import vocabularySetRoutes from "./vocabularySetRoutes.js"
import flashcardRoutes from "./flashcardRoutes.js"
import exerciseAnswerRoutes from "./exerciseAnswerRoutes.js"
import newsRoutes from "./newRoutes.js"
import dashBoardRoutes from "./dashboardRoutes.js"
import flashcardProgressRoutes from "./flashcardProgressRoutes.js"
import placementTestRoutes from "./placementTestRoutes.js"
import placementTestQuestionRoutes from "./placementTestQuestionRoutes.js"
import placementTestResultRoutes from "./placementTestResultRoutes.js"

const routes = (app) => {

  app.use('/auth', userRoutes)

  app.use('/courses', coursesRoutes)

  app.use('/lessons', lessonsRoutes)

  app.use('/exercises', exercisesRoutes)

  app.use('/questions', exerciseQuestionRoutes)

  app.use('/answers', exerciseAnswerRoutes)

  app.use('/progress', progressRoutes)

  app.use('/vocabulary-set', vocabularySetRoutes)

  app.use('/flashcard', flashcardRoutes)

  app.use('/news', newsRoutes)

  app.use('/enrollments', enrollmentRoutes)

  app.use('/dashboard', dashBoardRoutes)

  app.use('/flashcard-progress', flashcardProgressRoutes)

  app.use('/placement-tests', placementTestRoutes)

  app.use('/placement-test-questions', placementTestQuestionRoutes)

  app.use('/placement-test-results', placementTestResultRoutes)

}

export default routes;