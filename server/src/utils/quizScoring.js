/**
 * Deterministically grade a quiz submission against stored questions and passingScore.
 */
function gradeQuizSubmission(questions, answers, passingScore = 60) {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('Quiz has no questions to grade.');
  }

  if (!Array.isArray(answers) || answers.length !== questions.length) {
    const err = new Error(`Please answer all ${questions.length} questions before submitting.`);
    err.statusCode = 400;
    throw err;
  }

  let correctCount = 0;
  const questionResults = questions.map((question, index) => {
    const selectedIndex = answers[index];
    if (
      typeof selectedIndex !== 'number' ||
      !Number.isInteger(selectedIndex) ||
      selectedIndex < 0 ||
      selectedIndex >= question.options.length
    ) {
      const err = new Error(`Invalid answer selection for question ${index + 1}.`);
      err.statusCode = 400;
      throw err;
    }

    const isCorrect = selectedIndex === question.correctOptionIndex;
    if (isCorrect) {
      correctCount += 1;
    }

    return {
      questionId: question._id,
      questionText: question.questionText,
      options: question.options,
      selectedIndex,
      correctOptionIndex: question.correctOptionIndex,
      isCorrect,
      explanation: question.explanation || '',
    };
  });

  const totalQuestions = questions.length;
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  const passed = scorePercent >= passingScore;

  return {
    correctCount,
    totalQuestions,
    scorePercent,
    passingScore,
    passed,
    questionResults,
  };
}

module.exports = { gradeQuizSubmission };
