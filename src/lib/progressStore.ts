const KEY = 'ielts_attempted_tests';

export const getAttemptedIds = (): string[] => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const markAttempted = (id: string) => {
  try {
    const current = new Set(getAttemptedIds());
    current.add(id);
    localStorage.setItem(KEY, JSON.stringify(Array.from(current)));
  } catch {
    // ignore
  }
};

export const isAttempted = (id: string) => getAttemptedIds().includes(id);
