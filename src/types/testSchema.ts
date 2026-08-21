export interface TestCollection {
  schema_version: string;
  collection_id: string;
  title: string;
  test_count: number;
  tests: TestData[];
}

export interface TestData {
  test_id: string;
  title: string;
  source: any;
  exam_config: any;
  listening: ListeningData;
  reading: ReadingData;
  answer_key: any;
  validation: any;
}

export interface ListeningData {
  module: string;
  question_count: number;
  duration_seconds: number;
  review_seconds: number;
  audio: any;
  transcript_visibility: string;
  parts: ListeningPartData[];
}

export interface ListeningPartData {
  part_number: number;
  title: string;
  question_range: number[];
  question_groups: QuestionGroupData[];
  transcript_segments: any[];
}

export interface ReadingData {
  module: string;
  question_count: number;
  duration_seconds: number;
  layout: string;
  passages: ReadingPassageData[];
}

export interface ReadingPassageData {
  passage_number: number;
  title: string;
  question_range: number[];
  passage_blocks: BlockData[];
  question_groups: QuestionGroupData[];
}

export interface BlockData {
  id: string;
  source_block: number;
  source_paragraph?: number;
  type: 'paragraph' | 'table' | 'image';
  style?: string;
  text?: string;
  rows?: TableRowData[][];
  images?: { asset: string; alt: string }[];
}

export interface TableRowData {
  paragraphs: string[];
  text: string;
  colspan: number;
}

export interface QuestionGroupData {
  group_id: string;
  question_range: number[];
  question_type: string;
  answer_rule: any;
  render_blocks: BlockData[];
  questions: QuestionData[];
}

export interface QuestionData {
  number: number;
  prompt: string | null;
  control: string;
  options?: { value: string; label: string }[];
  shared_control?: any;
  accepted_answers: string[];
}
