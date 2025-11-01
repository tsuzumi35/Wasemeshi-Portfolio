"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogIn, LogOut } from "lucide-react"

export default function LoginButton() {
  const { data: session, status } = useSession()
  const router = useRouter()

  if (status === "loading") {
    return (
      <Button variant="outline" disabled className="w-28">
        ...
      </Button>
    )
  }

  if (session) {
    return (
      <Button onClick={() => signOut()} variant="outline" className="w-28">
        <LogOut className="h-4 w-4 mr-2" />
        ログアウト
      </Button>
    )
  }

  return (
    <Button onClick={() => router.push('/login')} className="bg-[#8B0000] hover:bg-[#7a0000] text-white w-28">
      <LogIn className="h-4 w-4 mr-2" />
      ログイン
    </Button>
  )
}