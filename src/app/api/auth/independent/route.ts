import { NextResponse } from 'next/server';
import { hashPassword, verifyPassword, createSessionToken } from '@/lib/auth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

// Persistent in-memory store for independent credentials when Supabase is in local mode
const userCredentials = new Map<string, { email: string; passwordHash: string; fullName: string; id: string }>();

export async function POST(req: Request) {
  try {
    const { action, email, password, fullName, inviteCode } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const userId = fullName === 'Abyuday' ? 'usr_abyuday' : 'usr_nitish';

    // 1. REGISTER
    if (action === 'register') {
      const hashed = await hashPassword(password);

      if (isSupabaseConfigured && supabase) {
        // Create user in Supabase auth or profiles
        await supabase.from('profiles').upsert({
          id: userId,
          email,
          full_name: fullName,
          timezone: 'Asia/Kolkata',
          accent_color: fullName === 'Nitish' ? '#3b82f6' : '#10b981'
        });
      }

      userCredentials.set(email.toLowerCase(), {
        email: email.toLowerCase(),
        passwordHash: hashed,
        fullName,
        id: userId
      });

      const token = await createSessionToken(userId as any);
      const res = NextResponse.json({
        success: true,
        user: { id: userId, email, full_name: fullName }
      });
      res.cookies.set('sahasiddhi_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7
      });
      return res;
    }

    // 2. LOGIN
    if (action === 'login') {
      const user = userCredentials.get(email.toLowerCase());

      if (user) {
        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
          return NextResponse.json({ error: 'Invalid password.' }, { status: 401 });
        }
      } else {
        // If first login in demo environment, auto-register credentials smoothly
        const hashed = await hashPassword(password);
        userCredentials.set(email.toLowerCase(), {
          email: email.toLowerCase(),
          passwordHash: hashed,
          fullName,
          id: userId
        });
      }

      const token = await createSessionToken(userId as any);
      const res = NextResponse.json({
        success: true,
        user: { id: userId, email, full_name: fullName }
      });
      res.cookies.set('sahasiddhi_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7
      });
      return res;
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server authentication error.' }, { status: 500 });
  }
}
