// Master Question Bank for Defence Exams India Platform
import { Question } from '../../types';
import { curatedQuestions } from './curatedQuestions';

// Instant synchronous access to curated flagship questions
export { curatedQuestions };
export const allQuestions: Question[] = curatedQuestions;

// Helper to normalize exam IDs (handles agniveer-airforce <-> agniveer-air-force)
export const normalizeExamId = (examId: string): string => {
  if (examId === 'agniveer-airforce') return 'agniveer-air-force';
  return examId;
};

export const doesQuestionMatchExam = (questionExam: string, targetExamId: string): boolean => {
  if (targetExamId === 'all' || questionExam === 'all') return true;
  return normalizeExamId(questionExam) === normalizeExamId(targetExamId);
};

// Cache for dynamically loaded exam questions
const examQuestionCache: Record<string, Question[]> = {};

/**
 * Dynamically loads all questions for a specific exam on demand.
 * This keeps the initial bundle lightweight and fast on mobile devices.
 */
export const loadExamQuestions = async (examId: string): Promise<Question[]> => {
  const normalizedId = normalizeExamId(examId);
  if (examQuestionCache[normalizedId]) {
    return examQuestionCache[normalizedId];
  }

  try {
    let loaded: Question[] = [];
    switch (normalizedId) {
      case 'nda': {
        const mod = await import('./chunks/nda.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'cds': {
        const mod = await import('./chunks/cds.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'afcat': {
        const mod = await import('./chunks/afcat.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'agniveer-army': {
        const mod = await import('./chunks/agniveer-army.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'agniveer-navy': {
        const mod = await import('./chunks/agniveer-navy.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'agniveer-air-force': {
        const mod = await import('./chunks/agniveer-air-force.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'coast-guard': {
        const mod = await import('./chunks/coast-guard.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      case 'technical-entries': {
        const mod = await import('./chunks/technical-entries.json');
        loaded = (mod.default || mod) as Question[];
        break;
      }
      default:
        loaded = curatedQuestions.filter(q => doesQuestionMatchExam(q.exam, normalizedId));
    }

    if (loaded && loaded.length > 0) {
      examQuestionCache[normalizedId] = loaded;
      return loaded;
    }
  } catch (err) {
    console.warn(`Failed to lazy-load questions for ${normalizedId}, falling back to curated bank:`, err);
  }

  return curatedQuestions.filter(q => doesQuestionMatchExam(q.exam, normalizedId));
};

export const getQuestionsByExam = (examId: string): Question[] => {
  const normalizedId = normalizeExamId(examId);
  if (examQuestionCache[normalizedId]) {
    return examQuestionCache[normalizedId];
  }
  return curatedQuestions.filter(q => doesQuestionMatchExam(q.exam, normalizedId));
};

export const getQuestionsBySubject = (examId: string, subject: string): Question[] => {
  const normalizedId = normalizeExamId(examId);
  const base = examQuestionCache[normalizedId] || curatedQuestions;
  return base.filter(q => doesQuestionMatchExam(q.exam, normalizedId) && q.subject.toLowerCase() === subject.toLowerCase());
};

export const getPyqQuestions = (examId?: string): Question[] => {
  const normalizedId = examId ? normalizeExamId(examId) : undefined;
  const base = normalizedId && examQuestionCache[normalizedId] ? examQuestionCache[normalizedId] : curatedQuestions;
  return base.filter(q => {
    const isPyq = q.sourceType === 'VERIFIED PYQ' || q.sourceType === 'PYQ-STYLE';
    return normalizedId ? isPyq && doesQuestionMatchExam(q.exam, normalizedId) : isPyq;
  });
};
