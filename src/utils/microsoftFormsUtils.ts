export interface MsFormQuestion {
  id: string;
  title: string;
}

/**
 * Extracts questions from Microsoft Forms draft/structure JSON
 */
export function extractMsQuestions(formMetadata: any): MsFormQuestion[] {
  const list: MsFormQuestion[] = [];
  if (!formMetadata || !Array.isArray(formMetadata.questions)) return list;
  
  formMetadata.questions.forEach((q: any) => {
    if (q.id && q.title) {
      list.push({
        id: q.id,
        title: q.title
      });
    }
  });
  return list;
}

/**
 * Converts Microsoft Forms responses payload to a standard analysis-ready CSV file
 */
export function convertMsFormResponsesToCSV(formMetadata: any, responsesData: any[]): { csvText: string; fileName: string } {
  const questions = extractMsQuestions(formMetadata);
  const formTitle = formMetadata.title || "Microsoft Form";
  
  // Format standard headers
  const headers = ["ID", "Submit Time", "Email", ...questions.map(q => q.title)];
  const csvRows: string[][] = [headers];
  const responses = Array.isArray(responsesData) ? responsesData : [];
  
  responses.forEach((resp: any) => {
    const row: string[] = [];
    // 1. ID
    row.push(String(resp.id || ""));
    // 2. Submit Time
    row.push(resp.submitDate || new Date().toISOString());
    // 3. Email
    row.push(resp.respondent || "anonymous@microsoft.internal");
    
    // 4. Answers mapped by question ID
    questions.forEach((q) => {
      // Answers in MS Forms API are often stored as key-value pairs or in an answer array
      const answerVal = resp.answers && typeof resp.answers === 'object' 
        ? resp.answers[q.id] 
        : (resp.answersList?.find((a: any) => a.questionId === q.id)?.answer || "");
        
      row.push(answerVal !== undefined && answerVal !== null ? String(answerVal) : "");
    });
    
    csvRows.push(row);
  });
  
  // Convert standard cells to CSV format with proper escape rules
  const csvText = csvRows.map(row => 
    row.map(val => {
      const stringified = String(val);
      if (stringified.includes(",") || stringified.includes('"') || stringified.includes("\n") || stringified.includes("\r")) {
        return `"${stringified.replace(/"/g, '""')}"`;
      }
      return stringified;
    }).join(",")
  ).join("\n");
  
  const cleanFileName = formTitle.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_ms_form.csv";
  
  return { csvText, fileName: cleanFileName };
}

/**
 * High quality Microsoft Form metadata structure
 */
export const MOCK_MS_FORM_METADATA = {
  formId: "ms_form_feedback_q2",
  title: "EMPulseAI MS Forms Feedback Pulse Questionnaire",
  questions: [
    { id: "q1", title: "Employee Name" },
    { id: "q2", title: "Department" },
    { id: "q3", title: "Office Location" },
    { id: "q4", title: "Employment Type" },
    { id: "q5", title: "Overall Experience Rating (1-5)" },
    { id: "q6", title: "What are the core aspects you LIKE about the current working conditions?" },
    { id: "q7", title: "What are the core aspects you DISLIKE or find frustrating about working here?" },
    { id: "q8", title: "Work-Life Balance (1-5 score)" },
    { id: "q9", title: "Compensation & Perks (1-5 score)" },
    { id: "q10", title: "Management Team Quality (1-5 score)" }
  ]
};

/**
 * High quality mock Microsoft Form responses
 */
export const MOCK_MS_FORM_RESPONSES = [
  {
    id: 1,
    submitDate: "2026-05-18T08:22:15Z",
    respondent: "julie.chapman@msft-enterprise.com",
    answers: {
      q1: "Julie Chapman",
      q2: "Engineering",
      q3: "Seattle",
      q4: "Full-Time",
      q5: "4",
      q6: "The Engineering documentation is extremely thorough. Everyone is friendly, and we have direct pairing sessions twice a week. Product requirements are clear and solid, allowing smooth development.",
      q7: "The legacy builds take almost 25 minutes. It can really stall active local deployments. Also, there are too many cross-team sync meetings that could easily be slack updates.",
      q8: "4",
      q9: "4",
      q10: "5"
    }
  },
  {
    id: 2,
    submitDate: "2026-05-19T11:40:50Z",
    respondent: "arthur.pendelton@msft-enterprise.com",
    answers: {
      q1: "Arthur Pendelton",
      q2: "Product",
      q3: "Remote",
      q4: "Full-Time",
      q5: "3",
      q6: "Truly remote-first culture with generous home office allowances. Highly active Slack channels and helpful team spaces. There's a true sense of collaborative engineering here.",
      q7: "We have some communication silos across regional departments. Slower response times on QA validations means our product releases occasionally slip by a few days.",
      q8: "3",
      q9: "4",
      q10: "3"
    }
  },
  {
    id: 3,
    submitDate: "2026-05-20T15:10:00Z",
    respondent: "gregory.shaw@msft-enterprise.com",
    answers: {
      q1: "Gregory Shaw",
      q2: "Sales",
      q3: "San Francisco",
      q4: "Full-Time",
      q5: "5",
      q6: "The commission and accelerator structure in sales is unparalleled. Direct mentorship from our regional leaders has accelerated my sales professional progression substantially.",
      q7: "Travel schedules can get hectic towards the end of the quarter. Expense reporting software is extremely buggy and takes forever to approve.",
      q8: "4",
      q9: "5",
      q10: "5"
    }
  },
  {
    id: 4,
    submitDate: "2026-05-22T09:05:12Z",
    respondent: "clara.oswald@msft-enterprise.com",
    answers: {
      q1: "Clara Oswald",
      q2: "Design",
      q3: "London",
      q4: "Contract",
      q5: "2",
      q6: "We have creative freedom when initiating design directions. Figma team boards are very supportive and active. The UI styling guidelines are highly structured.",
      q7: "Decisions are too slow. They go through five layout review loops before approval. Leadership lacks designers, so we are often managed by stakeholders who don't understand UX design constraints.",
      q8: "3",
      q9: "4",
      q10: "2"
    }
  },
  {
    id: 5,
    submitDate: "2026-05-24T14:50:35Z",
    respondent: "terry.crews@msft-enterprise.com",
    answers: {
      q1: "Terry Crews",
      q2: "Marketing",
      q3: "Remote",
      q4: "Full-Time",
      q5: "4",
      q6: "Wonderful, supportive colleagues! Generous benefits, including wellness perks, solid health coverage, and mental health days.",
      q7: "Budget allocation for experimental marketing campaigns is extremely low, leading to highly repetitive tasks. The corporate software suite is slow.",
      q8: "4",
      q9: "4",
      q10: "4"
    }
  }
];
