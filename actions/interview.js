"use server";

import { db } from "@/lib/prisma";
import { textModel, jsonModel, parseJson } from "@/lib/gemini";
import { getAuthedUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";




export async function generateQuiz() {
    const user = await getAuthedUser();
    rateLimit(`quiz:${user.id}`, { limit: 5 });

    const prompt = `
    Generate 10 technical interview questions for a ${user.industry
        } professional${user.skills?.length ? ` with expertise in ${user.skills.join(", ")}` : ""
        }.
    
    Each question should be multiple choice with 4 options.
    
    Return the response in this JSON format only, no additional text:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `;

    try {
        const result = await jsonModel.generateContent(prompt);
        const quiz = parseJson(result.response.text());
        const questions = (quiz.questions || []).filter(
            (q) => q?.question && Array.isArray(q.options) && q.options.includes(q.correctAnswer)
        );
        if (!questions.length) throw new Error("Invalid quiz format");

        return questions;
    } catch (error) {
        console.error("Error generating quiz:", error);
        throw new Error("Failed to generate quiz questions");
    }


}

export async function saveQuizResult(questions, answers) {

    const user = await getAuthedUser();


    if (!Array.isArray(questions) || !Array.isArray(answers) || questions.length > 20) {
        throw new Error("Invalid quiz data");
    }

    const questionResults = questions.map((q, index) => ({
        question: q.question,
        answer: q.correctAnswer,
        userAnswer: answers[index],
        isCorrect: q.correctAnswer === answers[index],
        explanation: q.explanation,
    }));

    // Score is computed on the server so it cannot be forged by the client
    const score =
        (questionResults.filter((q) => q.isCorrect).length / questionResults.length) * 100;

    // Get wrong answers
    const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

    let improvementTip = null;
    if (wrongAnswers.length > 0) {
        const wrongQuestionsText = wrongAnswers
            .map(
                (q) =>
                    `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
            )
            .join("\n\n");

        const improvementPrompt = `
      The user got the following ${user.industry} technical interview questions wrong:

      ${wrongQuestionsText}

      Based on these mistakes, provide a concise, specific improvement tip.
      Focus on the knowledge gaps revealed by these wrong answers.
      Keep the response under 2 sentences and make it encouraging.
      Don't explicitly mention the mistakes, instead focus on what to learn/practice.
    `;

        try {
            const tipResult = await textModel.generateContent(improvementPrompt);

            improvementTip = tipResult.response.text().trim();
        } catch (error) {
            console.error("Error generating improvement tip:", error);
            // Continue without improvement tip if generation fails
        }
    }
    try {
        const assessment = await db.assessment.create({
            data: {
                userId: user.id,
                quizScore: score,
                questions: questionResults,
                category: "Technical",
                improvementTip,
            },
        });

        return assessment;
    } catch (error) {
        console.error("Error saving quiz result:", error);
        throw new Error("Failed to save quiz result");
    }

}

export async function getAssessments() {
  const user = await getAuthedUser();

  try {
    const assessments = await db.assessment.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return assessments;
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}
