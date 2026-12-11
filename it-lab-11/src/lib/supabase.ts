// Optional Supabase REST Helper (falls back cleanly to localStorage if env vars are not set)

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export async function syncProgressToSupabase(payload: {
  userId: string;
  name: string;
  grade: string;
  totalScore: number;
  streakCount: number;
  completedLessonsCount: number;
}): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/student_progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        user_id: payload.userId,
        name: payload.name,
        grade: payload.grade,
        total_score: payload.totalScore,
        streak_count: payload.streakCount,
        completed_lessons_count: payload.completedLessonsCount,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
