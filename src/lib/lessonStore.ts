import { ExtractedTest } from '../types';

const STORAGE_KEY = 'ielts_lessons_store';

export const INITIAL_LESSONS: ExtractedTest[] = [
  {
    id: 'lesson-reading-18-t1',
    title: 'Cambridge IELTS 18 - Reading Test 1',
    moduleType: 'READING',
    sourceFileName: 'Cambridge_18_Test_1_Academic.pdf',
    createdAt: '2024-03-15',
    totalQuestions: 13,
    durationMinutes: 20,
    status: 'Đã trích xuất',
    summary: 'Bài đọc học thuật về "Urban Farming in Modern Cities" - phân tích tiềm năng và thách thức của nông nghiệp đô thị thẳng đứng.',
    sections: [
      {
        id: 'sec-1',
        sectionNumber: 1,
        title: 'Passage 1: Vertical Farming and Urban Agriculture',
        passage: `By the year 2050, nearly 80% of the Earth's population will reside in urban centers. Applying the most conservative estimates to current demographic trends, the human population will increase by about 3 billion people during this interim. An estimated 109 hectares of new land will be needed to grow enough food to feed them, if traditional farming practices continue as they are practiced today. At present, throughout the world, over 80% of the land that is suitable for raising crops is in use. Historically, some 15% of that has been laid waste by poor management practices. What can be done to ensure enough food for the world's population to live on?

The concept of indoor farming is not new, since hothouse production of tomatoes and other produce has been in vogue for some time. What is new is the urgent need to scale up this technology to accommodate another 3 billion people. Many believe an entirely new approach to indoor farming is required, employing cutting-edge technologies. One such proposal is for 'Vertical Farming'.

Vertical farming envisions multi-storey buildings in the heart of cities producing year-round crops. Plants would be grown in controlled indoor conditions, utilizing hydroponics or aeroponics, with artificial LED lighting optimized for photosynthesis. This dramatically reduces water consumption by up to 95% compared to open-field farming, as water is continuously recycled. Moreover, indoor environments eliminate the risk of crop failures due to severe weather events like droughts, floods, or pests, eliminating the necessity for chemical pesticides.`,
        instructions: 'Questions 1-5: Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE, or NOT GIVEN.',
        questions: [
          {
            id: 'q1',
            number: 1,
            type: 'true-false-not-given',
            question: 'By 2050, the majority of the world\'s population is expected to live in cities.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctAnswer: 'TRUE',
            explanation: 'The text explicitly states: "By the year 2050, nearly 80% of the Earth\'s population will reside in urban centers."'
          },
          {
            id: 'q2',
            number: 2,
            type: 'true-false-not-given',
            question: 'Traditional farming methods will be sufficient if better irrigation systems are developed.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctAnswer: 'FALSE',
            explanation: 'The passage argues that 10^9 hectares of new land would be needed if traditional farming practices continue, and over 80% of suitable land is already in use, meaning traditional farming will NOT be sufficient.'
          },
          {
            id: 'q3',
            number: 3,
            type: 'true-false-not-given',
            question: 'Vertical farming completely relies on natural sunlight through glass windows.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctAnswer: 'FALSE',
            explanation: 'The passage specifies: "utilizing hydroponics or aeroponics, with artificial LED lighting optimized for photosynthesis."'
          },
          {
            id: 'q4',
            number: 4,
            type: 'true-false-not-given',
            question: 'Vertical farming requires significantly less water than conventional agriculture.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctAnswer: 'TRUE',
            explanation: 'The passage mentions: "This dramatically reduces water consumption by up to 95% compared to open-field farming."'
          },
          {
            id: 'q5',
            number: 5,
            type: 'multiple-choice',
            question: 'Which of the following is cited as a key advantage of indoor vertical farming?',
            options: [
              'A. Lower initial construction costs than open farmland',
              'B. Elimination of crop damage caused by extreme weather and pests',
              'C. Ability to grow heavy livestock in urban apartments',
              'D. Complete independence from electricity supplies'
            ],
            correctAnswer: 'B',
            explanation: 'The passage states indoor environments eliminate the risk of crop failures due to severe weather events and pests.'
          }
        ]
      }
    ]
  },
  {
    id: 'lesson-writing-academic-1',
    title: 'IELTS Academic Writing - Task 1 & 2 Master Test',
    moduleType: 'WRITING',
    sourceFileName: 'IELTS_Writing_Actual_Tests_2024.pdf',
    createdAt: '2024-04-02',
    totalQuestions: 2,
    durationMinutes: 60,
    status: 'Đã trích xuất',
    summary: 'Đề thi Writing Task 1 (Bar Chart về tỷ lệ tiêu thụ năng lượng) và Task 2 (Thảo luận về làm việc từ xa & cân bằng cuộc sống).',
    sections: [],
    writingTasks: [
      {
        taskNumber: 1,
        title: 'Task 1: Renewable Energy Consumption',
        prompt: 'The chart below shows the percentage of electricity generated from renewable sources in four European countries between 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
        minWords: 150,
        sampleBand9: 'The bar chart illustrates the proportion of electricity produced using renewable energy resources across four specific European nations—Germany, Spain, Sweden, and the UK—over a ten-year timeframe from 2010 to 2020. Overall, all four countries experienced an upward trajectory in green energy adoption, with Sweden consistently maintaining the highest proportion throughout the period.'
      },
      {
        taskNumber: 2,
        title: 'Task 2: Remote Work vs Traditional Office',
        prompt: 'Some people believe that working from home brings more benefits to both employees and employers, while others argue that working in a traditional office environment is essential for productivity and teamwork. Discuss both views and give your own opinion. Write at least 250 words.',
        minWords: 250,
        sampleBand9: 'In recent years, the transition toward remote employment has sparked significant debate regarding corporate efficiency and work-life balance. While proponents advocate for telecommuting due to flexibility and reduced overhead costs, detractors contend that physical workspaces foster spontaneous collaboration. In my view, a hybrid model offers the most balanced approach.'
      }
    ]
  }
];

export const getStoredLessons = (): ExtractedTest[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_LESSONS));
      return INITIAL_LESSONS;
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_LESSONS;
  } catch (err) {
    console.error('Error loading lessons:', err);
    return INITIAL_LESSONS;
  }
};

export const saveLesson = (lesson: ExtractedTest): ExtractedTest[] => {
  try {
    const current = getStoredLessons();
    const existingIndex = current.findIndex(l => l.id === lesson.id);
    let updated: ExtractedTest[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = lesson;
    } else {
      updated = [lesson, ...current];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('ielts-lessons-updated', { detail: updated }));
    return updated;
  } catch (err) {
    console.error('Error saving lesson:', err);
    return getStoredLessons();
  }
};

export const deleteLesson = (id: string): ExtractedTest[] => {
  try {
    const current = getStoredLessons();
    const updated = current.filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('ielts-lessons-updated', { detail: updated }));
    return updated;
  } catch (err) {
    console.error('Error deleting lesson:', err);
    return getStoredLessons();
  }
};

export const getLessonById = (id: string): ExtractedTest | undefined => {
  const current = getStoredLessons();
  return current.find(l => l.id === id);
};
