"use client"

import { useState } from "react"
import { History, Award, Mail, ChevronLeft, ChevronRight, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"

export default function MyPage() {
  const [showContactPage, setShowContactPage] = useState(false)

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert("お問い合わせありがとうございます。")
    setShowContactPage(false)
  }

  if (showContactPage) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] pb-16">
        <header className="bg-[#F5F5F7] border-b border-border px-4 py-3 sticky top-0 z-10">
          <div className="max-w-md mx-auto flex items-center">
            <Button variant="ghost" size="sm" onClick={() => setShowContactPage(false)} className="mr-2 -ml-2">
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <h1 className="text-xl font-bold text-center flex-1 mr-8">お問い合わせ</h1>
          </div>
        </header>
        <div className="px-4 py-4">
          <div className="max-w-md mx-auto">
            <form onSubmit={handleContactSubmit} className="space-y-6">
              <div>
                <label htmlFor="contact-type" className="block text-sm font-medium text-gray-700 mb-1">
                  お問い合わせ種別
                </label>
                <Select>
                  <SelectTrigger id="contact-type">
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bug">不具合の報告</SelectItem>
                    <SelectItem value="feature">機能のリクエスト</SelectItem>
                    <SelectItem value="info">掲載情報について</SelectItem>
                    <SelectItem value="other">その他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  メールアドレス
                </label>
                <Input id="email" type="email" placeholder="your@email.com" required />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                  お問い合わせ内容
                </label>
                <Textarea id="message" placeholder="こちらにお問い合わせ内容をご記入ください。" rows={6} required />
              </div>
              <div>
                <Button type="submit" className="w-full bg-[#8B0000] hover:bg-[#8B0000]/90">
                  送信する
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">マイページ</h1>

      <div className="space-y-4">
        <Link href="#" className="block bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <LogIn className="h-6 w-6 mr-4 text-gray-600" />
              <span className="text-lg">ログイン、新規登録</span>
            </div>
            <ChevronRight className="h-6 w-6 text-gray-400" />
          </div>
        </Link>

        <Link href="#" className="block bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <History className="h-6 w-6 mr-4 text-gray-600" />
              <span className="text-lg">閲覧履歴</span>
            </div>
            <ChevronRight className="h-6 w-6 text-gray-400" />
          </div>
        </Link>

        <Link href="#" className="block bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Award className="h-6 w-6 mr-4 text-gray-600" />
              <span className="text-lg">称号</span>
            </div>
            <ChevronRight className="h-6 w-6 text-gray-400" />
          </div>
        </Link>

        <button
          onClick={() => setShowContactPage(true)}
          className="w-full text-left bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Mail className="h-6 w-6 mr-4 text-gray-600" />
              <span className="text-lg">お問い合わせ</span>
            </div>
            <ChevronRight className="h-6 w-6 text-gray-400" />
          </div>
        </button>
      </div>
    </div>
  )
}
