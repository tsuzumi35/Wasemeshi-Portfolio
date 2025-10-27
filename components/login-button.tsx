"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { LogIn, LogOut } from "lucide-react"
import Image from "next/image"

export default function LoginButton() {
  const { data: session, status } = useSession()

  // セッション情報を読み込んでいる間の表示
  if (status === "loading") {
    return <div className="w-24 h-9 bg-slate-200 animate-pulse rounded-md" />
  }

  // ログイン済みの時の表示
  if (session) {
    return (
      <div className="flex items-center gap-2">
        {session.user?.image && (
          <Image
            src={session.user.image}
            alt={session.user.name || "avatar"}
            width={32}
            height={32}
            className="rounded-full"
          />
        )}
        <Button variant="ghost" size="sm" onClick={() => signOut()}>
          <LogOut className="h-4 w-4 mr-1.5" />
          ログアウト
        </Button>
      </div>
    )
  }

  // 未ログインの時の表示
  return (
    <Button variant="outline" size="sm" onClick={() => signIn("google")}>
      <LogIn className="h-4 w-4 mr-1.5" />
      ログイン
    </Button>
  )
}