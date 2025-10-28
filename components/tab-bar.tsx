"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, MapPin, Search, User } from "lucide-react"
import { cn } from "@/lib/utils"

// "export function TabBar()" を "export default function TabBar()" に変更
export default function TabBar() {
  const pathname = usePathname()

  const tabs = [
    { href: "/", label: "ホーム", icon: Home },
    { href: "/search", label: "検索", icon: Search },
    { href: "/decide", label: "お店決め", icon: MapPin },
    { href: "/mypage", label: "マイページ", icon: User },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t">
      <div className="flex justify-around h-10">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex flex-col items-center justify-center w-full text-sm font-medium transition-colors",
              pathname === tab.href
                ? "text-primary"
                : "text-muted-foreground hover:text-primary"
            )}
          >
            <tab.icon className="h-6 w-6" />
          </Link>
        ))}
      </div>
    </div>
  )
}

// 修正: タブバーがスクロール時に流れないようにするため、親要素の高さを確認し、z-indexを競合しないように設定
