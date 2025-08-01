import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

interface QuizRequest {
  topic: string;
  questionCount: number;
  difficulty: string;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: QuizRequest = await request.json();
    const { topic, questionCount, difficulty } = body;

    if (!topic || !questionCount || !difficulty) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get Gemini API key from environment
    const geminiApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    console.log("Gemini API Key:", geminiApiKey);

    if (!geminiApiKey) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    // Create prompt for Gemini
    const prompt = `Generate ${questionCount} ${difficulty} level multiple choice questions about ${topic}. 
    
    Format the response as a JSON array with this exact structure:
    [
      {
        "id": 1,
        "question": "Question text here?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswer": "Option A"
      }
    ]
    
    Requirements:
    - Each question should have exactly 4 options (A, B, C, D)
    - The correctAnswer should be one of the options exactly as written
    - Questions should be ${difficulty} difficulty level
    - Make sure the JSON is valid and properly formatted
    - Questions should be diverse and cover different aspects of ${topic}
    - For easy questions: basic concepts and definitions
    - For medium questions: practical applications and moderate complexity
    - For hard questions: advanced concepts, edge cases, and detailed scenarios`;

    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", await response.text());
      return NextResponse.json(
        { error: "Failed to generate questions" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;

    // Extract JSON from the response
    let questions: Question[];
    try {
      // Find JSON array in the response
      const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("No JSON array found in response");
      }

      questions = JSON.parse(jsonMatch[0]);

      // Validate questions structure
      if (!Array.isArray(questions)) {
        throw new Error("Response is not an array");
      }

      questions = questions.map((q, index) => ({
        id: index + 1,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
      }));
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError);
      console.error("Raw response:", generatedText);

      // Fallback: Generate simple questions if parsing fails
      questions = generateFallbackQuestions(topic, questionCount, difficulty);
    }

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Fallback function to generate questions if Gemini fails
function generateFallbackQuestions(
  topic: string,
  count: number,
  difficulty: string
): Question[] {
  const questions: Question[] = [];

  for (let i = 1; i <= count; i++) {
    questions.push({
      id: i,
      question: `What is a key concept related to ${topic}?`,
      options: [
        "Option A - Basic concept",
        "Option B - Intermediate concept",
        "Option C - Advanced concept",
        "Option D - Related concept",
      ],
      correctAnswer: "Option A - Basic concept",
    });
  }

  return questions;
}
