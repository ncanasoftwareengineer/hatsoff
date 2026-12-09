const API_URL = "/api/ai";

function getAIErrorMessage(response, payload) {
  const code = payload?.error?.code;

  if (code === "missing_api_key" || response.status === 503 && code === "missing_api_key") {
    return "AI configuration is missing. Please contact the site administrator.";
  }
  if (code === "authentication_error" || response.status === 401) {
    return "The AI service rejected its server configuration. Please contact the site administrator.";
  }
  if (code === "permission_denied" || response.status === 403) {
    return "The configured AI service does not have permission to process this request.";
  }
  if (code === "model_not_found" || response.status === 404) {
    return "The configured AI model is unavailable. Please contact the site administrator.";
  }
  if (code === "rate_limited" || response.status === 429) {
    return "The AI service is busy. Please wait a moment and try again.";
  }

  return payload?.error?.message || "The AI request failed. Please try again.";
}

async function askAI(prompt) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error("No network connection. Please try again when you are online.");
  }

  let response;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 60000) : null;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: controller?.signal
    });
  } catch (error) {
    console.error("AI network failure:", error?.message || error);
    if (controller?.signal.aborted) {
      throw new Error("The AI request timed out. Please try again.");
    }
    throw new Error("The AI server could not be reached. Please try again.");
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    console.error("AI response parsing failure:", error?.message || error);
    throw new Error("The AI server returned an invalid response.");
  }

  if (!response.ok) {
    const message = getAIErrorMessage(response, payload);
    console.error("AI request failed:", {
      status: response.status,
      code: payload?.error?.code || "unknown"
    });
    throw new Error(message);
  }

  const text = String(payload?.text || "").trim();
  if (!text) {
    throw new Error("The AI service returned an empty response. Please try again.");
  }

  return text;
}



/*
SUMMARY
*/

export async function summarizeNote(
title,
content
){

return await askAI(

`Summarize these study notes.

TITLE:
${title}

CONTENT:
${content}

Give a concise revision summary using bullet points.`

);

}



/*
QUIZ
*/

export async function generateQuiz(
title,
content
){

return await askAI(

`Create 13 revision questions from these study notes.

TITLE:
${title}

CONTENT:
${content}

Only return the questions.`

);

}



/*
FLASHCARDS
*/

export async function generateFlashcards(
title,
content
){

return await askAI(

`Create 15 flashcards from these study notes.

TITLE:
${title}

CONTENT:
${content}

Format:

Q:
A:

Q:
A:

Keep them concise.`

);

}



/*
STUDY PLAN
*/

export async function generateStudyPlan(
title,
content
){

return await askAI(

`Create a practical 7-day study plan from these notes.

TITLE:
${title}

CONTENT:
${content}

Requirements:

- Day 1 to Day 7
- Daily objectives
- Revision activities
- Practice tasks
- Keep it student friendly
- Use bullet points`

);

}



/*
EXPLAIN NOTE
*/

export async function explainNote(
title,
content
){

return await askAI(

`Explain these study notes in a beginner-friendly way while covering the topic in great depth.Assume i have no prior knowledge, but teach me untill i understand it at an advanced level.
Start with a simple definition
Explain the topic step by step from the basics to advanced concepts
Break down every difficult term before using it
Explain why each concept exists not just what it is
Show how the concept works behind the scenes
Use simple language first, then introduce technical terms
Give multiple real-world examples from everyday life
Include practical applications in different industries
Explain most misconceptions and mistakes
Highlight important facts that students often forget
Include memory tricks and often mnemonics where possible
compare similar concepts in a table
mention advantages and disadvantages where applicable
explain cause-and-effect relationships
explain the historical background if relevant
make the explanation detailed enough to replace a full textbook chapter while remaining engaging and beginner-friendly
end with a "what you should now understand" checklist
Organize the explanations using clear headings and subheadings
if the notes are incomplete, fill out the missing information using accurate knowledge 
explain everything in a logical order without skipping major steps
repeat most important ideas in different words to reinforce understanding
give exam tips and revision strategies
end with a one page summary of the entire topic
explain abbreviations in full before using them
teach important vocabulary and definitions
mention current trends or modern developments related to the topic
point out common calculation errors
include formulas with explanations if possible
summarize each major section before proceeding to the next
mention interesting facts that make the topic memorable
include diagrams where applicable

TITLE:
${title}

CONTENT:
${content}

Include:

- Main concept
- Detailed explanation
-More detailed explanation
- Real-world examples
- Important facts
- Exam tips

Use clear headings.`

);

}



/*
MCQ GENERATOR
*/

export async function generateMcqs(
title,
content
){

return await askAI(

`Create 25 multiple-choice questions from these notes.

TITLE:
${title}

CONTENT:
${content}

Format exactly like:

1. Question

A.
B.
C.
D.

Answer: A

Generate 25 questions.`

);

}

export async function generateRevisionPack(
title,
content
){

return await askAI(

`Create a complete revision pack.

TITLE:
${title}

CONTENT:
${content}

Include:

1. Concise and improved Summary

2. Key Points

3. Flashcards

4. 5 Revision Questions

5. 5 Multiple Choice Questions with Answers

6. Exam Tips

7. mind map

8.study plan

Format clearly using headings.`

);

}

export async function improveNote(
title,
content
){

return await askAI(

`Rewrite these study notes into a clean, professional and exam-ready format and let the appear to be human-written not ai notes.

TITLE:
${title}

CONTENT:
${content}

Requirements:

- Clear headings
- Bullet points
- Better grammar
- Easier to revise
- Keep all important information

Return only the improved note.`

);

}

export async function generateMindMap(
title,
content
){

return await askAI(

`Create a text-based mind map.

TITLE:
${title}

CONTENT:
${content}

Format example:

Topic
├── Main Idea 1
│   ├── Detail
│   ├── Detail
├── Main Idea 2
│   ├── Detail

Keep it concise and organized.`

);

}

export async function mygenerateStudyPlan(
title,
content
){

return await askAI(

`Create a study plan.

TOPIC:
${title}

CONTENT:
${content}

Generate:

1. Learning objectives

2. Daily study schedule

3. Revision strategy

4. Estimated completion timeline

Format neatly and be very realistic.`

);

}