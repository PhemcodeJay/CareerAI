import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function matchJob(resume: string, jobDescription: string): Promise<number> {
  if (!resume || !jobDescription) return 0.5;
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: "You are an expert ATS. Analyze how well the resume matches the job description. Return ONLY a number between 0.0 and 1.0 representing the match score." },
        { role: "user", content: `RESUME:\n${resume.slice(0, 2000)}\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 2000)}\n\nMatch score (0.0-1.0):` }
      ],
      temperature: 0.3,
    });
    const content = response.choices[0]?.message?.content?.trim() || "0.5";
    const match = content.match(/0\.\d+|1\.0|1|0/);
    if (match) {
      return Math.max(0.0, Math.min(1.0, parseFloat(match[0])));
    }
    return 0.5;
  } catch (e) {
    return 0.5;
  }
}

export async function tailorResume(resume: string, jobDescription: string): Promise<string> {
  if (!resume || !jobDescription) return resume || "Please add your resume to get tailored versions.";
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: "You are an expert resume writer and ATS optimization specialist. Tailor the resume to match the job description. NEVER fabricate skills. Optimize keywords. Return ONLY the tailored resume." },
        { role: "user", content: `ORIGINAL RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}\n\nTAILORED RESUME:` }
      ],
      temperature: 0.5,
    });
    return response.choices[0]?.message?.content?.trim() || resume;
  } catch (e) {
    return resume;
  }
}

export async function generateCoverLetter(resume: string, jobDescription: string, careerPath: string): Promise<string> {
  if (!resume || !jobDescription) return "Please add your resume to generate a cover letter.";
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: `You are an experienced ${careerPath} writing a professional cover letter. Write a compelling, concise cover letter addressing the specific job. Keep it to 3-4 paragraphs.` },
        { role: "user", content: `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}\n\nWrite a tailored cover letter:` }
      ],
      temperature: 0.7,
    });
    return response.choices[0]?.message?.content?.trim() || "";
  } catch (e) {
    return "Error generating cover letter.";
  }
}

export async function generateInterviewQuestions(resume: string, jobDescription: string, careerPath: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: `You are a senior ${careerPath} interviewer. Generate 10 relevant questions.` },
        { role: "user", content: `Resume: ${resume || 'None'}\nJob: ${jobDescription || 'General'}\n\nGenerate 10 questions covering technical, behavioral, and system design. Output one question per line without numbering.` }
      ],
      temperature: 0.7,
    });
    const text = response.choices[0]?.message?.content?.trim() || "";
    return text.split('\n').filter(q => q.trim().length > 0).slice(0, 10);
  } catch (e) {
    return ["Tell me about your experience.", "What is your biggest weakness?"];
  }
}

export async function evaluateInterviewAnswer(question: string, answer: string, context: string): Promise<{ feedback: string, score: number }> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: "You are an interview coach. Evaluate the answer. Provide a score (0-10) on the first line, followed by feedback." },
        { role: "user", content: `Question: ${question}\nAnswer: ${answer}\nContext: ${context}\n\nProvide score (0-10) on line 1, then feedback:` }
      ],
      temperature: 0.5,
    });
    const text = response.choices[0]?.message?.content?.trim() || "7\nGood attempt.";
    const lines = text.split('\n');
    let score = parseFloat(lines[0].replace(/[^\d.]/g, ''));
    if (isNaN(score)) score = 7;
    return {
      score: Math.min(10, Math.max(0, score)),
      feedback: lines.slice(1).join('\n').trim()
    };
  } catch (e) {
    return { score: 7, feedback: "Good answer! Try providing more examples." };
  }
}

export async function generateNetworkingMessage(profile: string, recruiter: string, company: string, jobTitle: string, type: string): Promise<string> {
  const prompts = {
    outreach: "Write an initial LinkedIn outreach message to a recruiter. Under 120 words.",
    followup: "Write a polite follow-up message that's not pushy.",
    referral: "Write a referral request message that's respectful and clear."
  };
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: prompts[type as keyof typeof prompts] || prompts.outreach },
        { role: "user", content: `Profile: ${profile}\nRecruiter: ${recruiter}\nCompany: ${company}\nJob: ${jobTitle}\n\nWrite message:` }
      ],
      temperature: 0.7,
    });
    return response.choices[0]?.message?.content?.trim() || "";
  } catch (e) {
    return "Error generating message.";
  }
}

export async function fetchJobs(careerPath: string): Promise<any[]> {
  try {
    const term = careerPath.toLowerCase().replace(' engineer', '').replace(' developer', '');
    const res = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(term)}&limit=30`);
    if (res.ok) {
      const data = await res.json();
      return data.jobs || [];
    }
    return [];
  } catch (e) {
    return [];
  }
}