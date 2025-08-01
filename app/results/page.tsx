"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SignedIn } from "@clerk/nextjs";

interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  userAnswers: string[];
  questions: Array<{
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
  }>;
}

export default function ResultsPage() {
  const [results, setResults] = useState<QuizResult | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedResults = localStorage.getItem("quizResults");
    if (!storedResults) {
      router.push("/");
      return;
    }

    setResults(JSON.parse(storedResults));
  }, [router]);

  if (!results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Loading Results...</h2>
        </div>
      </div>
    );
  }

  const percentage = Math.round((results.correctAnswers / results.totalQuestions) * 100);
  const scoreColor = percentage >= 80 ? "text-green-600" : percentage >= 60 ? "text-yellow-600" : "text-red-600";
  const scoreBgColor = percentage >= 80 ? "bg-green-100" : percentage >= 60 ? "bg-yellow-100" : "bg-red-100";

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return "Excellent! You're a master!";
    if (percentage >= 80) return "Great job! You really know your stuff!";
    if (percentage >= 70) return "Good work! You have solid knowledge!";
    if (percentage >= 60) return "Not bad! Keep learning!";
    if (percentage >= 50) return "You're getting there! Study more!";
    return "Keep practicing! You'll improve!";
  };

  return (
    <SignedIn>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <h1 className="text-2xl font-bold text-gray-900">Quiz Results</h1>
              <button
                onClick={() => router.push("/")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Take Another Quiz
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Score Summary */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="text-center">
              <div className={`w-32 h-32 rounded-full ${scoreBgColor} flex items-center justify-center mx-auto mb-6`}>
                <span className={`text-4xl font-bold ${scoreColor}`}>{percentage}%</span>
              </div>
              
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {getScoreMessage(percentage)}
              </h2>
              
              <p className="text-xl text-gray-600 mb-6">
                You got {results.correctAnswers} out of {results.totalQuestions} questions correct!
              </p>

              {/* Score Bar */}
              <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
                <div
                  className={`h-4 rounded-full transition-all duration-500 ${
                    percentage >= 80 ? "bg-green-500" : percentage >= 60 ? "bg-yellow-500" : "bg-red-500"
                  }`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setShowAnswers(!showAnswers)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  {showAnswers ? "Hide Answers" : "Show Answers"}
                </button>
                
                <button
                  onClick={() => {
                    localStorage.removeItem("quizResults");
                    router.push("/");
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Take New Quiz
                </button>
              </div>
            </div>
          </div>

          {/* Detailed Answers */}
          {showAnswers && (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Detailed Answers</h3>
              
              <div className="space-y-6">
                {results.questions.map((question, index) => {
                  const userAnswer = results.userAnswers[index];
                  const isCorrect = userAnswer === question.correctAnswer;
                  
                  return (
                    <div key={question.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-900">
                          Question {index + 1}
                        </h4>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          isCorrect 
                            ? "bg-green-100 text-green-800" 
                            : "bg-red-100 text-red-800"
                        }`}>
                          {isCorrect ? "Correct" : "Incorrect"}
                        </span>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{question.question}</p>
                      
                      <div className="space-y-2">
                        {question.options.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className={`p-3 rounded-lg border-2 ${
                              option === question.correctAnswer
                                ? "border-green-500 bg-green-50"
                                : option === userAnswer && !isCorrect
                                ? "border-red-500 bg-red-50"
                                : "border-gray-200"
                            }`}
                          >
                            <div className="flex items-center">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${
                                option === question.correctAnswer
                                  ? "border-green-500 bg-green-500"
                                  : option === userAnswer && !isCorrect
                                  ? "border-red-500 bg-red-500"
                                  : "border-gray-300"
                              }`}>
                                {option === question.correctAnswer && (
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                                {option === userAnswer && !isCorrect && (
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                              </div>
                              <span className="font-medium">{option}</span>
                              {option === question.correctAnswer && (
                                <span className="ml-auto text-green-600 font-semibold">✓ Correct Answer</span>
                              )}
                              {option === userAnswer && !isCorrect && (
                                <span className="ml-auto text-red-600 font-semibold">✗ Your Answer</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </SignedIn>
  );
} 