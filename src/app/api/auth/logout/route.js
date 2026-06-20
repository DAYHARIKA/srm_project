import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { removeAuthCookie } from '@/lib/auth';

export async function POST() {
  try {
    const cookieStore = await cookies();
    removeAuthCookie(cookieStore);

    return NextResponse.json({
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout API Error:', error);
    return NextResponse.json(
      { error: 'An error occurred during logout' },
      { status: 500 }
    );
  }
}
