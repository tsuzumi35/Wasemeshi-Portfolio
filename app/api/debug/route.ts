import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'; // Vercelのエッジキャッシュを無効化

export async function GET() {
  const debugInfo = {
    authSecret: process.env.AUTH_SECRET ? `設定あり (長さ: ${process.env.AUTH_SECRET.length})` : '未設定',
    nextAuthSecret: process.env.NEXTAUTH_SECRET ? `設定あり (長さ: ${process.env.NEXTAUTH_SECRET.length})` : '未設定',
    nextAuthUrl: process.env.NEXTAUTH_URL || '未設定',
    googleClientId: process.env.GOOGLE_CLIENT_ID ? '設定あり' : '未設定',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ? '設定あり' : '未設定',
    nodeEnv: process.env.NODE_ENV || '不明',
  };

  return NextResponse.json(debugInfo);
}
