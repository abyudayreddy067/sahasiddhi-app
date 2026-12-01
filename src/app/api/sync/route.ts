import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');

  if (isSupabaseConfigured && supabase) {
    const [tasksRes, targetsRes, logsRes, groupRes, proposalsRes, todosRes] = await Promise.all([
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('task_targets').select('*'),
      date
        ? supabase.from('task_logs').select('*').eq('date', date)
        : supabase.from('task_logs').select('*'),
      supabase.from('groups').select('*').limit(1).single(),
      supabase.from('head_proposals').select('*').order('created_at', { ascending: false }),
      supabase.from('daily_todos').select('*').order('created_at', { ascending: false })
    ]);

    return NextResponse.json({
      tasks: tasksRes.data || [],
      targets: targetsRes.data || [],
      logs: logsRes.data || [],
      group: groupRes.data || null,
      proposals: proposalsRes.data || [],
      todos: todosRes.data || []
    });
  }

  return NextResponse.json({
    tasks: [],
    targets: [],
    logs: [],
    group: null,
    proposals: [],
    todos: []
  });
}

export async function DELETE() {
  if (isSupabaseConfigured && supabase) {
    await Promise.all([
      supabase.from('task_logs').delete().neq('id', ''),
      supabase.from('task_targets').delete().neq('id', ''),
      supabase.from('tasks').delete().neq('id', ''),
      supabase.from('daily_todos').delete().neq('id', '')
    ]);
  }
  return NextResponse.json({ cleared: true });
}
