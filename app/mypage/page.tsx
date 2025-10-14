"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Edit2, QrCode, ScrollText, Heart, Trophy, Settings, LifeBuoy, X, Briefcase, MoreVertical, FileText, Shield } from "lucide-react"
import React, { useState } from "react"

// --- 型定義 ---
type StoreHistory = {
  name: string
  genre: string
  area: string
  date: string
  visits: number
}

type Favorite = {
  name: string
  genre: string
  area: string
}

type Job = {
    storeName: string;
    jobTitle: string;
    salary: string;
    area: string;
}

// --- ダミーデータ ---
const initialNickname = "わせメシ太郎"

const history: StoreHistory[] = [
  { name: "早稲田ラーメン横丁", genre: "ラーメン", area: "西早稲田", date: "2025/10/07", visits: 12 },
  { name: "カフェ・ド・早稲田", genre: "カフェ", area: "早稲田", date: "2025/10/06", visits: 7 },
  { name: "大隈食堂", genre: "定食", area: "早稲田", date: "2025/10/05", visits: 3 },
  { name: "ワセメシカレー", genre: "カレー", area: "高田馬場", date: "2025/09/28", visits: 1 },
]

const favorites: Favorite[] = [
  { name: "イタリアンバル 早稲田", genre: "イタリアン", area: "西早稲田" },
  { name: "焼肉 たんたん", genre: "焼肉", area: "高田馬場" },
]

const jobs: Job[] = [
    { storeName: "早稲田ラーメン横丁", jobTitle: "ホールスタッフ", salary: "時給1,300円〜", area: "西早稲田" },
    { storeName: "カフェ・ド・早稲田", jobTitle: "キッチン・バリスタ", salary: "時給1,250円〜", area: "早稲田" },
    { storeName: "うどん処 早稲田", jobTitle: "調理補助", salary: "時給1,200円〜", area: "早稲田" },
]

// --- ヘルパー関数 ---
const RANKS = [
    { visits: 1, title: "ビギナー", color: "bg-gray-100 text-gray-800 border-gray-300" },
    { visits: 2, title: "リピーター", color: "bg-blue-100 text-blue-800 border-blue-300" },
    { visits: 5, title: "常連", color: "bg-orange-100 text-orange-800 border-orange-300" },
    { visits: 10, title: "マスター", color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
]

function getRank(visits: number) {
    return RANKS.slice().reverse().find(rank => visits >= rank.visits) || RANKS[0];
}

const totalVisits = history.reduce((sum, item) => sum + item.visits, 0);
const highestRank = getRank(Math.max(...history.map(h => h.visits), 0));

// --- メインコンポーネント ---
export default function MyPage() {
  const [nickname, setNickname] = useState(initialNickname)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  const [isJobsModalOpen, setIsJobsModalOpen] = useState(false)
  const [isAccountMenuOpen, setAccountMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#8B0000]">マイページ</h1>
            <p className="text-gray-600 text-sm">あなたの活動履歴</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={() => setIsJobsModalOpen(true)}>
              <Briefcase className="h-4 w-4" />
            </Button>
            <Button size="sm" className="flex items-center gap-2 bg-[#8B0000] hover:bg-[#7a0000]">
              <QrCode className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="overflow-hidden shadow-sm">
            <CardContent className="p-4 flex items-center gap-4">
              <img src={`https://placehold.co/100x100/E9D5D5/8B0000?text=${nickname.charAt(0)}`} alt="Avatar" className="w-16 h-16 rounded-full border-2 border-white shadow-md" />
              <div className="flex-grow">
                <h2 className="text-xl font-bold">{nickname}</h2>
                <p className="text-xs text-gray-500">メンバー登録日: 2025/08/01</p>
              </div>
              <div className="relative">
                <Button variant="ghost" size="icon" onClick={() => setAccountMenuOpen(!isAccountMenuOpen)}>
                  <MoreVertical className="h-5 w-5" />
                </Button>
                {isAccountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border z-20">
                    <button onClick={() => {setIsEditModalOpen(true); setAccountMenuOpen(false);}} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <Edit2 className="h-4 w-4" /> プロフィール編集
                    </button>
                    <button className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <Settings className="h-4 w-4" /> 設定
                    </button>
                    <button onClick={() => {setIsContactModalOpen(true); setAccountMenuOpen(false);}} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <LifeBuoy className="h-4 w-4" /> お問い合わせ
                    </button>
                  </div>
                )}
              </div>
            </CardContent>
            <div className="grid grid-cols-3 border-t">
              <div className="p-3 text-center">
                <p className="font-bold text-lg text-[#8B0000]">{totalVisits}</p>
                <p className="text-xs text-gray-500">総来店数</p>
              </div>
              <div className="p-3 text-center border-l">
                <p className="font-bold text-lg text-[#8B0000]">{favorites.length}</p>
                <p className="text-xs text-gray-500">お気に入り</p>
              </div>
              <div className="p-3 text-center border-l">
                <p className="font-bold text-lg text-[#8B0000]">{highestRank.title}</p>
                <p className="text-xs text-gray-500">最高称号</p>
              </div>
            </div>
          </Card>

          <Tabs defaultValue="history" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-gray-200">
              <TabsTrigger value="history">来店履歴</TabsTrigger>
              <TabsTrigger value="favorites">お気に入り</TabsTrigger>
              <TabsTrigger value="ranks">称号</TabsTrigger>
            </TabsList>
            
            <TabsContent value="history" className="mt-4">
              <Card>
                <CardContent className="p-4 space-y-4">
                  {history.map((his, idx) => (
                    <li key={idx} className="flex items-center justify-between list-none">
                      <div>
                        <span className="font-semibold">{his.name}</span>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <Badge variant="secondary">{his.genre}</Badge>
                          <span>{his.date}</span>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">{his.visits}回</span>
                    </li>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="favorites" className="mt-4">
              <Card>
                <CardContent className="p-4 space-y-3">
                  {favorites.map((fav, idx) => (
                    <li key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg list-none">
                      <div>
                        <p className="font-semibold">{fav.name}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <Badge variant="secondary">{fav.genre}</Badge>
                          <span>{fav.area}</span>
                        </div>
                      </div>
                      <Heart className="h-5 w-5 text-red-400 fill-current" />
                    </li>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ranks" className="mt-4">
              <Card>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
                  {RANKS.map(rankInfo => {
                    const hasRank = history.some(h => h.visits >= rankInfo.visits);
                    return (
                      <div key={rankInfo.title} className={`p-4 border rounded-lg text-center ${hasRank ? rankInfo.color : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
                        <Trophy className={`mx-auto mb-2 h-8 w-8 ${hasRank ? 'text-current' : ''}`} />
                        <p className="font-bold text-sm">{rankInfo.title}</p>
                        <p className="text-xs">{hasRank ? '獲得済み' : `来店${rankInfo.visits}回`}</p>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          <Card>
            <CardHeader><CardTitle className="text-lg">アカウント</CardTitle></CardHeader>
            <CardContent className="divide-y">
                <div className="py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 rounded-t-md px-2"><span>設定</span><Settings className="h-5 w-5 text-gray-500" /></div>
                <div onClick={() => setIsContactModalOpen(true)} className="py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 px-2"><span>お問い合わせ</span><LifeBuoy className="h-5 w-5 text-gray-500" /></div>
                <div className="py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 px-2"><span>利用規約</span><FileText className="h-5 w-5 text-gray-500" /></div>
                <div className="py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 rounded-b-md px-2"><span>プライバシーポリシー</span><Shield className="h-5 w-5 text-gray-500" /></div>
            </CardContent>
          </Card>

        </div>
      </main>

      {isEditModalOpen && <EditProfileModal currentNickname={nickname} onSave={setNickname} onClose={() => setIsEditModalOpen(false)} />}
      {isContactModalOpen && <ContactModal onClose={() => setIsContactModalOpen(false)} />}
      {isJobsModalOpen && <JobsModal onClose={() => setIsJobsModalOpen(false)} />}
    </div>
  )
}


// --- Sub Components ---

const EditProfileModal = ({ currentNickname, onSave, onClose }: { currentNickname: string, onSave: (newName: string) => void, onClose: () => void }) => {
    const [newName, setNewName] = useState(currentNickname);
    const handleSave = () => { if(newName.trim()) { onSave(newName.trim()); onClose(); } }
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <Card className="w-[90%] max-w-md rounded-2xl" onClick={(e) => e.stopPropagation()}>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center"><span>プロフィール編集</span><Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button></CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label htmlFor="nickname" className="text-sm font-medium text-gray-700">新しいニックネーム</label>
                        <input id="nickname" type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm" />
                    </div>
                    <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>キャンセル</Button><Button className="bg-[#8B0000] hover:bg-[#7a0000]" onClick={handleSave}>保存する</Button></div>
                </CardContent>
            </Card>
        </div>
    )
}

const ContactModal = ({ onClose }: { onClose: () => void }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <Card className="w-[90%] max-w-md rounded-2xl" onClick={(e) => e.stopPropagation()}>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center"><span>お問い合わせ</span><Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button></CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label htmlFor="contact-type" className="text-sm font-medium text-gray-700">お問い合わせ種別</label>
                        <select id="contact-type" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm rounded-md">
                            <option>機能に関するご要望</option><option>不具合の報告</option><option>その他</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="contact-details" className="text-sm font-medium text-gray-700">詳細</label>
                        <textarea id="contact-details" rows={4} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm" placeholder="できるだけ詳しくご記入ください。" />
                    </div>
                    <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>キャンセル</Button><Button className="bg-[#8B0000] hover:bg-[#7a0000]">送信する</Button></div>
                </CardContent>
            </Card>
        </div>
    )
}

const JobsModal = ({ onClose }: { onClose: () => void }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <Card className="w-[90%] max-w-md h-[80vh] flex flex-col rounded-2xl" onClick={(e) => e.stopPropagation()}>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center"><span>求人情報</span><Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button></CardTitle>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto space-y-4">
                    {jobs.map((job, idx) => (
                        <div key={idx} className="p-4 border rounded-lg hover:bg-gray-50">
                            <h3 className="font-bold text-[#8B0000]">{job.storeName}</h3>
                            <p className="font-semibold text-gray-800">{job.jobTitle}</p>
                            <div className="flex justify-between items-center mt-2 text-sm">
                                <span className="font-bold text-green-600">{job.salary}</span>
                                <Badge variant="secondary">{job.area}</Badge>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    )
}

const GlobalStyles = () => (
    <style jsx global>{`
      .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
      @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      [data-state=active] {
        background-color: white;
        color: #8B0000;
        box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
      }
    `}</style>
  );

