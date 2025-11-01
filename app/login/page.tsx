"use client"

import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Bookmark, Camera } from "lucide-react"

// Googleアイコン
const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="h-6 w-6 mr-3">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.42-4.55H24v8.51h12.8c-.57 2.73-2.23 5.06-4.79 6.62l7.83 6.03C44.63 36.25 46.98 30.86 46.98 24.55z"></path>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.83-6.03c-2.15 1.45-4.92 2.3-8.06 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
    <path fill="none" d="M0 0h48v48H0z"></path>
  </svg>
);

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-white">
      <header className="bg-[#900000] shadow-lg">
        <div className="max-w-md mx-auto px-4 py-3">
          <h1 className="text-xl font-bold text-center text-white tracking-wider">わせメシ</h1>
        </div>
      </header>
      <main className="flex flex-col items-center p-6 pt-8">
        <div className="w-full max-w-sm text-center">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-800 to-yellow-500 mb-3">
            最高のわせメシ体験を
          </h2>
          <p className="text-gray-600 mb-8">ログインして、わせメシの全機能を使いこなそう。</p>

          <div className="bg-white/60 backdrop-blur-sm border border-gray-200 rounded-xl p-6 space-y-5 text-left mb-10 shadow-lg">
            {/* ブックマーク機能 */}
            <div className="flex items-start gap-4">
              <div className="bg-gradient-to-br from-blue-400 to-indigo-500 p-2 rounded-full mt-1 shadow-md">
                <Bookmark className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">お気に入りのお店を保存</h3>
                <p className="text-sm text-gray-600">自分だけの「行きたいお店リスト」を作成できます。</p>
              </div>
            </div>

            {/* 投稿機能 */}
            <div className="flex items-start gap-4">
              <div className="bg-gradient-to-br from-green-400 to-teal-500 p-2 rounded-full mt-1 shadow-md">
                <Camera className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">最高の「わせメシ」を共有</h3>
                <p className="text-sm text-gray-600">あなたが見つけた感動の一皿をみんなに自慢しよう。</p>
              </div>
            </div>
          </div>

          <Button 
            onClick={() => signIn("google", { callbackUrl: "/" })} // ログイン後にホームへ
            className="bg-white hover:bg-gray-100 text-gray-700 font-bold py-4 px-6 border border-gray-300 rounded-full shadow-lg flex items-center justify-center w-full text-base transition-transform transform hover:scale-105"
          >
            <GoogleIcon />
            Googleでかんたんログイン
          </Button>
        </div>
      </main>
    </div>
  );
}