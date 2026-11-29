import { NextResponse } from 'next/server';
import { hashPassword, verifyPassword, createSessionToken } from '@/lib/auth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

// In-memory credential fallback if Supabase is not yet populated
let localPasswordHash: string | null = null;
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

export async function GET() {
  // Check if initial shared password has been set up
  let isConfigured = false;
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('shared_password_credentials').select('id').limit(1).single();
    if (data) isConfigured = true;
  } else {
    isConfigured = localPasswordHash !== null;
  }
  return NextResponse.json({ isSetupRequired: !isConfigured });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, profileId, password, newPassword } = body;

    // Rate-limiting check: 5 attempts per 60 seconds
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const now = Date.now();
    const attempt = loginAttempts.get(ip) || { count: 0, lastAttempt: now };

    if (now - attempt.lastAttempt > 60000) {
      attempt.count = 0;
      attempt.lastAttempt = now;
    }

    if (attempt.count >= 8) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait 1 minute.' },
        { status: 429 }
      );
    }

    // Action 1: First-Time Shared Password Setup
    if (action === 'setup') {
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Shared password must be at least 6 characters long.' },
          { status: 400 }
        );
      }
      const hashed = await hashPassword(newPassword);

      if (isSupabaseConfigured && supabase) {
        await supabase.from('shared_password_credentials').upsert({
          id: 'primary_circle_cred',
          group_id: 'grp_sahasiddhi_core',
          password_hash: hashed,
          updated_at: new Date().toISOString()
        });
      } else {
        localPasswordHash = hashed;
      }

      return NextResponse.json({ success: true, message: 'Shared password established successfully.' });
    }

    // Action 2: Login with Profile Selection & Shared Password
    if (action === 'login') {
      if (!profileId || !['usr_nitish', 'usr_abyuday'].includes(profileId)) {
        return NextResponse.json({ error: 'Please select a valid profile (Nitish or Abyuday).' }, { status: 400 });
      }

      if (!password) {
        return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
      }

      let activeHash = localPasswordHash;
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('shared_password_credentials').select('password_hash').limit(1).single();
        if (data?.password_hash) activeHash = data.password_hash;
      }

      // If no password set up yet, require setup first
      if (!activeHash) {
        return NextResponse.json({ error: 'Initial password not setup yet.', requiresSetup: true }, { status: 400 });
      }

      const isValid = await verifyPassword(password, activeHash);
      if (!isValid) {
        attempt.count += 1;
        loginAttempts.set(ip, attempt);
        return NextResponse.json({ error: 'Invalid shared password.' }, { status: 401 });
      }

      // Clear attempt count on success
      loginAttempts.delete(ip);

      // Create session token & HTTP-only cookie
      const token = await createSessionToken(profileId as 'usr_nitish' | 'usr_abyuday');
      const res = NextResponse.json({
        success: true,
        user: {
          id: profileId,
          full_name: profileId === 'usr_nitish' ? 'Nitish' : 'Abyuday'
        }
      });

      res.cookies.set('sahasiddhi_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      });

      return res;
    }

    // Action 3: Logout
    if (action === 'logout') {
      const res = NextResponse.json({ success: true });
      res.cookies.delete('sahasiddhi_session');
      return res;
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Authentication error.' }, { status: 500 });
  }
}
