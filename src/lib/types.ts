export type Subject = {
  id: string;
  name: string;
  track: string;
  icon: string;
};

export type Teacher = {
  id: string;
  name: string;
  subject_id: string | null;
  bio: string | null;
};

export type Question = {
  id: string;
  subject_id: string;
  year: number;
  attempt: string;
  topic: string;
  question_text: string;
  answer_text: string | null;
  difficulty: string;
};

export type Lecture = {
  id: string;
  title: string;
  description: string | null;
  subject_id: string;
  teacher_id: string;
  youtube_id: string;
  order_index: number;
};

export type QuestionFilters = {
  subjectId: string | null;
  year: string;
  attempt: string;
  topic: string;
  difficulty: string;
  search: string;
};
