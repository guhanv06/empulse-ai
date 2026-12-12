export interface FormQuestion {
  id: string;
  title: string;
}

/**
 * Extracts questions from raw Google Form metadata payload
 */
export function extractQuestions(formMetadata: any): FormQuestion[] {
  const list: FormQuestion[] = [];
  if (!formMetadata || !Array.isArray(formMetadata.items)) return list;
  
  formMetadata.items.forEach((item: any) => {
    if (item.questionItem && item.questionItem.question) {
      list.push({
        id: item.questionItem.question.questionId,
        title: item.title || `Question (${item.questionItem.question.questionId})`
      });
    } else if (item.questionGroupItem && Array.isArray(item.questionGroupItem.questions)) {
      item.questionGroupItem.questions.forEach((q: any) => {
        list.push({
          id: q.questionId,
          title: `${item.title || "Group"} - ${q.title || q.questionId}`
        });
      });
    }
  });
  return list;
}

/**
 * Converts Google Form responses payload to a standard analysis-ready CSV file
 */
export function convertFormResponsesToCSV(formMetadata: any, responsesData: any): { csvText: string; fileName: string } {
  const questions = extractQuestions(formMetadata);
  const formTitle = formMetadata.info?.title || "Google Form";
  
  // Format standard headers
  const headers = ["Timestamp", "Respondent Email", ...questions.map(q => q.title)];
  const csvRows: string[][] = [headers];
  const responses = Array.isArray(responsesData?.responses) ? responsesData.responses : [];
  
  responses.forEach((resp: any) => {
    const row: string[] = [];
    // 1. Timestamp
    row.push(resp.createTime || new Date().toISOString());
    // 2. Respondent Email
    row.push(resp.respondentEmail || "anonymous@workspace.internal");
    
    // 3. Question Answers matching question ID order
    questions.forEach((q) => {
      const answerObj = resp.answers?.[q.id];
      if (answerObj && answerObj.textAnswers && Array.isArray(answerObj.textAnswers.answers)) {
        const textArr = answerObj.textAnswers.answers.map((ans: any) => ans.value || "");
        row.push(textArr.join("; "));
      } else {
        row.push("");
      }
    });
    
    csvRows.push(row);
  });
  
  // Convert standard cells to RFC text with strict quoting delimiters
  const csvText = csvRows.map(row => 
    row.map(val => {
      const stringified = String(val);
      if (stringified.includes(",") || stringified.includes('"') || stringified.includes("\n") || stringified.includes("\r")) {
        return `"${stringified.replace(/"/g, '""')}"`;
      }
      return stringified;
    }).join(",")
  ).join("\n");
  
  const cleanFileName = formTitle.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_form.csv";
  
  return { csvText, fileName: cleanFileName };
}

/**
 * High quality mock form metadata representing standard enterprise questionnaire
 */
export const MOCK_FORM_METADATA = {
  formId: "mock_form_feedback_101",
  info: {
    title: "EMPulseAI HR Feedback Pulse Questionnaire",
    documentTitle: "EMPulseAI Q2 Pulse"
  },
  items: [
    {
      title: "Employee Name",
      questionItem: {
        question: { questionId: "q_name", required: true }
      }
    },
    {
      title: "Department",
      questionItem: {
        question: { questionId: "q_dept", required: false }
      }
    },
    {
      title: "Office Location",
      questionItem: {
        question: { questionId: "q_loc", required: false }
      }
    },
    {
      title: "Employment Type",
      questionItem: {
        question: { questionId: "q_type", required: false }
      }
    },
    {
      title: "Overall Experience Rating (1-5)",
      questionItem: {
        question: { questionId: "q_rate", required: true }
      }
    },
    {
      title: "What are the core aspects you LIKE about the current working conditions?",
      questionItem: {
        question: { questionId: "q_likes", required: true }
      }
    },
    {
      title: "What are the core aspects you DISLIKE or find frustrating about working here?",
      questionItem: {
        question: { questionId: "q_dislikes", required: true }
      }
    },
    {
      title: "Work-Life Balance (1-5 score)",
      questionItem: {
        question: { questionId: "q_wlb", required: false }
      }
    },
    {
      title: "Compensation & Perks (1-5 score)",
      questionItem: {
        question: { questionId: "q_comp", required: false }
      }
    },
    {
      title: "Management Team Quality (1-5 score)",
      questionItem: {
        question: { questionId: "q_mgt", required: false }
      }
    }
  ]
};

/**
 * High quality mock form responses for offline preview demonstration
 */
export const MOCK_FORM_RESPONSES = {
  responses: [
    {
      responseId: "resp_01",
      createTime: "2026-05-15T09:30:00Z",
      respondentEmail: "sarah.jenkins@company.com",
      answers: {
        "q_name": { textAnswers: { answers: [{ value: "Sarah Jenkins" }] } },
        "q_dept": { textAnswers: { answers: [{ value: "Engineering" }] } },
        "q_loc": { textAnswers: { answers: [{ value: "San Francisco" }] } },
        "q_type": { textAnswers: { answers: [{ value: "Full-Time" }] } },
        "q_rate": { textAnswers: { answers: [{ value: "5" }] } },
        "q_likes": { textAnswers: { answers: [{ value: "Incredible engineering culture, complete hybrid flexibility with core hours, high level of engineering autonomy and a very welcoming onboarding flow." }] } },
        "q_dislikes": { textAnswers: { answers: [{ value: "The standard review cycles are too long. Decisions about who gets promoted feel political rather than meritocratic." }] } },
        "q_wlb": { textAnswers: { answers: [{ value: "5" }] } },
        "q_comp": { textAnswers: { answers: [{ value: "4" }] } },
        "q_mgt": { textAnswers: { answers: [{ value: "4" }] } }
      }
    },
    {
      responseId: "resp_02",
      createTime: "2026-05-16T14:45:00Z",
      respondentEmail: "marcus.vance@company.com",
      answers: {
        "q_name": { textAnswers: { answers: [{ value: "Marcus Vance" }] } },
        "q_dept": { textAnswers: { answers: [{ value: "Product" }] } },
        "q_loc": { textAnswers: { answers: [{ value: "Seattle" }] } },
        "q_type": { textAnswers: { answers: [{ value: "Full-Time" }] } },
        "q_rate": { textAnswers: { answers: [{ value: "3" }] } },
        "q_likes": { textAnswers: { answers: [{ value: "The comp and perks are solid. Great health benefits, premium equipment. The office in Seattle has a gorgeous view of Puget Sound." }] } },
        "q_dislikes": { textAnswers: { answers: [{ value: "Insane alignment overhead. We spend half the week in alignment syncs, status updates, and duplicating work across Jira/Confluence. Let engineers focus on build time!" }] } },
        "q_wlb": { textAnswers: { answers: [{ value: "2" }] } },
        "q_comp": { textAnswers: { answers: [{ value: "5" }] } },
        "q_mgt": { textAnswers: { answers: [{ value: "2" }] } }
      }
    },
    {
      responseId: "resp_03",
      createTime: "2026-05-18T10:15:00Z",
      respondentEmail: "rebecca.lin@company.com",
      answers: {
        "q_name": { textAnswers: { answers: [{ value: "Rebecca Lin" }] } },
        "q_dept": { textAnswers: { answers: [{ value: "Sales" }] } },
        "q_loc": { textAnswers: { answers: [{ value: "Remote" }] } },
        "q_type": { textAnswers: { answers: [{ value: "Contract" }] } },
        "q_rate": { textAnswers: { answers: [{ value: "4" }] } },
        "q_likes": { textAnswers: { answers: [{ value: "Great leadership team that genuinely supports career progression and provides frequent mentoring opportunities." }] } },
        "q_dislikes": { textAnswers: { answers: [{ value: "Our commission structure can be confusing. DEI initiatives are spoken about but seem lacking in real actions in core sales units." }] } },
        "q_wlb": { textAnswers: { answers: [{ value: "4" }] } },
        "q_comp": { textAnswers: { answers: [{ value: "3" }] } },
        "q_mgt": { textAnswers: { answers: [{ value: "5" }] } }
      }
    },
    {
      responseId: "resp_04",
      createTime: "2026-05-20T16:20:00Z",
      respondentEmail: "david.kim@company.com",
      answers: {
        "q_name": { textAnswers: { answers: [{ value: "David Kim" }] } },
        "q_dept": { textAnswers: { answers: [{ value: "Design" }] } },
        "q_loc": { textAnswers: { answers: [{ value: "San Francisco" }] } },
        "q_type": { textAnswers: { answers: [{ value: "Full-Time" }] } },
        "q_rate": { textAnswers: { answers: [{ value: "2" }] } },
        "q_likes": { textAnswers: { answers: [{ value: "We have an amazing, diverse team of creative workers. Everyone is kind, and the creative collaboration process is exciting." }] } },
        "q_dislikes": { textAnswers: { answers: [{ value: "Micro-management is suffocating. Design decisions are made by committee rather than trust in professional designers. Feels like design is just service delivery." }] } },
        "q_wlb": { textAnswers: { answers: [{ value: "3" }] } },
        "q_comp": { textAnswers: { answers: [{ value: "3" }] } },
        "q_mgt": { textAnswers: { answers: [{ value: "1" }] } }
      }
    },
    {
      responseId: "resp_05",
      createTime: "2026-05-22T11:00:00Z",
      respondentEmail: "elena.rostova@company.com",
      answers: {
        "q_name": { textAnswers: { answers: [{ value: "Elena Rostova" }] } },
        "q_dept": { textAnswers: { answers: [{ value: "Engineering" }] } },
        "q_loc": { textAnswers: { answers: [{ value: "Remote" }] } },
        "q_type": { textAnswers: { answers: [{ value: "Full-Time" }] } },
        "q_rate": { textAnswers: { answers: [{ value: "4" }] } },
        "q_likes": { textAnswers: { answers: [{ value: "The engineering team and culture are fantastic. Mentors and lead developers are super supportive." }] } },
        "q_dislikes": { textAnswers: { answers: [{ value: "Promotional review structure needs simplification. The review matrix decisions can feel like political plays rather than real work satisfaction." }] } },
        "q_wlb": { textAnswers: { answers: [{ value: "4" }] } },
        "q_comp": { textAnswers: { answers: [{ value: "4" }] } },
        "q_mgt": { textAnswers: { answers: [{ value: "4" }] } }
      }
    }
  ]
};
