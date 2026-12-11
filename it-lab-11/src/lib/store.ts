import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProgress {
  lessonId: string;
  completed: boolean;
  quizScore: number | null;
  completedAt: string | null;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  name: string; // `${firstName} ${lastName}`
  birthDate: string; // YYYY-MM-DD
  role: 'student' | 'teacher';
  avatar?: string;
  grade: string;
  joinedAt: string;
}

export interface RegisterUserData {
  firstName: string;
  lastName: string;
  birthDate: string;
  grade: string;
  role: 'student' | 'teacher';
}

export interface AuthResult {
  success: boolean;
  message: string;
  user?: User;
}

export interface ExamResult {
  id: string;
  mode: 'blitz' | 'module' | 'final';
  title: string;
  score: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  date: string;
}

export interface EditorSnippet {
  title: string;
  code: string;
  language: string;
}

interface AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  user: User | null;
  setUser: (user: User | null) => void;
  registeredUsers: User[];
  registerUser: (data: RegisterUserData) => AuthResult;
  loginUser: (data: { firstName: string; lastName: string; birthDate?: string }) => AuthResult;
  logoutUser: () => void;
  teacherName: string;
  setTeacherName: (name: string) => void;
  schoolName: string;
  setSchoolName: (name: string) => void;
  progress: UserProgress[];
  updateProgress: (lessonId: string, completed: boolean, quizScore?: number) => void;
  getLessonProgress: (lessonId: string) => UserProgress | undefined;
  getModuleProgress: (moduleId: string) => number;
  getTotalProgress: () => number;
  totalScore: number;
  addScore: (points: number) => void;
  badges: string[];
  addBadge: (badge: string) => void;
  bookmarks: string[];
  toggleBookmark: (lessonId: string) => void;
  lessonNotes: Record<string, string>;
  setLessonNote: (lessonId: string, note: string) => void;
  examHistory: ExamResult[];
  addExamResult: (result: ExamResult) => void;
  customEditorSnippet: EditorSnippet | null;
  setCustomEditorSnippet: (snippet: EditorSnippet | null) => void;
  streakCount: number;
  lastActiveDate: string | null;
  recordDailyActivity: () => void;
  solvedChallenges: string[];
  markChallengeSolved: (challengeId: string, xp: number) => void;
  gameRecords: {
    codeTyperWpm: number;
    binaryBest: number;
    bugHunterBest: number;
    memoryBestMoves: number | null;
    wordleWins: number;
    promptBest: number;
    monkeyTypeWpm: number;
    snakeBest: number;
    cyberBest: number;
    hexBest: number;
    reflexBest: number;
    best2048: number;
    portBest: number;
  };
  updateGameRecord: (
    game:
      | 'codeTyperWpm'
      | 'binaryBest'
      | 'bugHunterBest'
      | 'memoryBestMoves'
      | 'wordleWins'
      | 'promptBest'
      | 'monkeyTypeWpm'
      | 'snakeBest'
      | 'cyberBest'
      | 'hexBest'
      | 'reflexBest'
      | 'best2048'
      | 'portBest',
    value: number
  ) => void;
  dailyQuests: {
    date: string;
    lessonDone: boolean;
    challengeDone: boolean;
    gameDone: boolean;
    bonusClaimed: boolean;
  };
  claimDailyQuestBonus: () => boolean;
  activeLessonId: string | null;
  setActiveLessonId: (id: string | null) => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
}

const MODULE_LESSON_COUNTS: Record<string, number> = {
  'module-1': 9,
  'module-2': 8,
  'module-3': 9,
  'module-4': 13,
};

const TOTAL_LESSONS = 39;

const INITIAL_REGISTERED_USERS: User[] = [
  {
    id: 'demo-sarvar-007',
    firstName: 'Sarvar',
    lastName: 'Salimov',
    name: 'Sarvar Salimov',
    birthDate: '2007-04-12',
    role: 'student',
    grade: '11-A',
    joinedAt: '2024-09-01',
  },
  {
    id: 'demo-rustam-teacher',
    firstName: 'Rustam',
    lastName: 'Karimov',
    name: 'Rustam Karimov',
    birthDate: '1988-10-25',
    role: 'teacher',
    grade: '11-A',
    joinedAt: '2024-09-01',
  }
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Theme & Sound
      theme: 'light',
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      soundEnabled: true,
      toggleSound: () =>
        set((state) => ({ soundEnabled: !state.soundEnabled })),

      // User & Auth State
      user: null,
      setUser: (user) => set({ user }),
      registeredUsers: INITIAL_REGISTERED_USERS,

      registerUser: (data) => {
        const cleanFirst = data.firstName.trim();
        const cleanLast = data.lastName.trim();
        const cleanDate = data.birthDate.trim();

        if (!cleanFirst || !cleanLast) {
          return {
            success: false,
            message: "Iltimos, ism va familiyangizni to'liq kiriting!",
          };
        }

        if (!cleanDate) {
          return {
            success: false,
            message: "Iltimos, tug'ilgan sanangizni tanlang!",
          };
        }

        // Check if user already exists (case-insensitive name check)
        const normFirst = cleanFirst.toLowerCase();
        const normLast = cleanLast.toLowerCase();

        const alreadyExists = get().registeredUsers.some(
          (u) =>
            u.firstName.trim().toLowerCase() === normFirst &&
            u.lastName.trim().toLowerCase() === normLast
        );

        if (alreadyExists) {
          return {
            success: false,
            message: "Bu foydalanuvchi oldin ro'yxatdan o'tgan",
          };
        }

        const newUser: User = {
          id: 'user-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          firstName: cleanFirst,
          lastName: cleanLast,
          name: `${cleanFirst} ${cleanLast}`,
          birthDate: cleanDate,
          role: data.role || 'student',
          grade: data.grade || '11-A',
          joinedAt: new Date().toISOString().split('T')[0],
        };

        set((state) => ({
          registeredUsers: [...state.registeredUsers, newUser],
          user: newUser,
          showAuthModal: false,
        }));

        return {
          success: true,
          message: "Ro'yxatdan muvaffaqiyatli o'tdingiz!",
          user: newUser,
        };
      },

      loginUser: (data) => {
        const cleanFirst = data.firstName.trim().toLowerCase();
        const cleanLast = data.lastName.trim().toLowerCase();

        if (!cleanFirst || !cleanLast) {
          return {
            success: false,
            message: "Iltimos, ism va familiyangizni kiriting!",
          };
        }

        const foundUser = get().registeredUsers.find(
          (u) =>
            u.firstName.trim().toLowerCase() === cleanFirst &&
            u.lastName.trim().toLowerCase() === cleanLast
        );

        if (!foundUser) {
          return {
            success: false,
            message: "Bunday foydalanuvchi topilmadi! Iltimos, oldin ro'yxatdan o'ting.",
          };
        }

        set({ user: foundUser, showAuthModal: false });
        return {
          success: true,
          message: "Xush kelibsiz!",
          user: foundUser,
        };
      },

      logoutUser: () => set({ user: null }),

      // Teacher & School details for Certificates
      teacherName: 'Rustam Karimov',
      setTeacherName: (name) => set({ teacherName: name }),
      schoolName: '11-sonli ixtisoslashtirilgan umumta\'lim maktabi',
      setSchoolName: (name) => set({ schoolName: name }),

      // Progress
      progress: [],
      updateProgress: (lessonId, completed, quizScore) => {
        set((state) => {
          const existing = state.progress.find((p) => p.lessonId === lessonId);
          if (existing) {
            return {
              progress: state.progress.map((p) =>
                p.lessonId === lessonId
                  ? {
                      ...p,
                      completed,
                      quizScore: quizScore !== undefined ? quizScore : p.quizScore,
                      completedAt: completed ? new Date().toISOString() : p.completedAt,
                    }
                  : p
              ),
            };
          }
          return {
            progress: [
              ...state.progress,
              {
                lessonId,
                completed,
                quizScore: quizScore !== undefined ? quizScore : null,
                completedAt: completed ? new Date().toISOString() : null,
              },
            ],
          };
        });
        if (completed) {
          get().recordDailyActivity();
          const today = new Date().toISOString().split('T')[0];
          set((state) => {
            const q = state.dailyQuests.date === today
              ? state.dailyQuests
              : { date: today, lessonDone: false, challengeDone: false, gameDone: false, bonusClaimed: false };
            return { dailyQuests: { ...q, lessonDone: true } };
          });
        }
      },

      getLessonProgress: (lessonId) => {
        return get().progress.find((p) => p.lessonId === lessonId);
      },

      getModuleProgress: (moduleId) => {
        const { progress } = get();
        const totalLessons = MODULE_LESSON_COUNTS[moduleId] || 0;
        if (totalLessons === 0) return 0;
        const completedCount = progress.filter(
          (p) => p.lessonId.startsWith(moduleId) && p.completed
        ).length;
        return Math.round((completedCount / totalLessons) * 100);
      },

      getTotalProgress: () => {
        const { progress } = get();
        const completedCount = progress.filter((p) => p.completed).length;
        return Math.round((completedCount / TOTAL_LESSONS) * 100);
      },

      // Score
      totalScore: 0,
      addScore: (points) =>
        set((state) => ({ totalScore: state.totalScore + points })),

      // Badges
      badges: [],
      addBadge: (badge) =>
        set((state) => ({
          badges: state.badges.includes(badge)
            ? state.badges
            : [...state.badges, badge],
        })),

      // Bookmarks (Xatcho'plar)
      bookmarks: [],
      toggleBookmark: (lessonId) =>
        set((state) => ({
          bookmarks: state.bookmarks.includes(lessonId)
            ? state.bookmarks.filter((id) => id !== lessonId)
            : [...state.bookmarks, lessonId],
        })),

      // Personal Lesson Notes (Shaxsiy konspektlar)
      lessonNotes: {},
      setLessonNote: (lessonId, note) =>
        set((state) => ({
          lessonNotes: {
            ...state.lessonNotes,
            [lessonId]: note,
          },
        })),

      // Exam History (Bilim Sinovi natijalari)
      examHistory: [],
      addExamResult: (result) => {
        set((state) => ({
          examHistory: [result, ...state.examHistory].slice(0, 20),
        }));
        get().recordDailyActivity();
      },

      // Custom Editor Snippet handoff from Lessons
      customEditorSnippet: null,
      setCustomEditorSnippet: (snippet) => set({ customEditorSnippet: snippet }),

      // Daily Streak
      streakCount: 0,
      lastActiveDate: null,
      recordDailyActivity: () =>
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          if (state.lastActiveDate === today) {
            return {};
          }
          const yesterdayDate = new Date();
          yesterdayDate.setDate(yesterdayDate.getDate() - 1);
          const yesterday = yesterdayDate.toISOString().split('T')[0];

          const nextStreak =
            state.lastActiveDate === yesterday ? state.streakCount + 1 : 1;

          return {
            streakCount: nextStreak,
            lastActiveDate: today,
          };
        }),

      // Solved Coding Challenges
      solvedChallenges: [],
      markChallengeSolved: (challengeId, xp) => {
        const state = get();
        const isNew = !state.solvedChallenges.includes(challengeId);
        if (isNew) {
          const updated = [...state.solvedChallenges, challengeId];
          set({
            solvedChallenges: updated,
            totalScore: state.totalScore + xp,
            badges:
              updated.length >= 3 && !state.badges.includes('Algoritm ustasi')
                ? [...state.badges, 'Algoritm ustasi']
                : state.badges,
          });
        }
        get().recordDailyActivity();
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const q = state.dailyQuests.date === today
            ? state.dailyQuests
            : { date: today, lessonDone: false, challengeDone: false, gameDone: false, bonusClaimed: false };
          return { dailyQuests: { ...q, challengeDone: true } };
        });
      },

      // Mini-game Records
      gameRecords: {
        codeTyperWpm: 0,
        binaryBest: 0,
        bugHunterBest: 0,
        memoryBestMoves: null,
        wordleWins: 0,
        promptBest: 0,
        monkeyTypeWpm: 0,
        snakeBest: 0,
        cyberBest: 0,
        hexBest: 0,
        reflexBest: 0,
        best2048: 0,
        portBest: 0,
      },
      updateGameRecord: (game, value) => {
        set((state) => {
          const prev = state.gameRecords;
          let updated = { ...prev };
          if (game === 'memoryBestMoves') {
            if (prev.memoryBestMoves === null || value < prev.memoryBestMoves) {
              updated.memoryBestMoves = value;
            }
          } else if (value > prev[game]) {
            updated[game] = value;
          }
          return { gameRecords: updated };
        });
        get().recordDailyActivity();
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const q = state.dailyQuests.date === today
            ? state.dailyQuests
            : { date: today, lessonDone: false, challengeDone: false, gameDone: false, bonusClaimed: false };
          return { dailyQuests: { ...q, gameDone: true } };
        });
      },

      // Daily Quests
      dailyQuests: {
        date: '',
        lessonDone: false,
        challengeDone: false,
        gameDone: false,
        bonusClaimed: false,
      },
      claimDailyQuestBonus: () => {
        const today = new Date().toISOString().split('T')[0];
        const q = get().dailyQuests;
        if (q.date === today && q.lessonDone && q.challengeDone && q.gameDone && !q.bonusClaimed) {
          set((state) => ({
            totalScore: state.totalScore + 50,
            dailyQuests: { ...q, bonusClaimed: true },
          }));
          return true;
        }
        return false;
      },

      // Active lesson
      activeLessonId: null,
      setActiveLessonId: (id) => set({ activeLessonId: id }),

      // Auth modal
      showAuthModal: false,
      setShowAuthModal: (show) => set({ showAuthModal: show }),
    }),
    {
      name: 'it-lab-11-storage',
    }
  )
);
