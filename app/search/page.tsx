"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
// ▼▼▼ useRouterをインポート ▼▼▼
import { useRouter } from "next/navigation"
import { Plus, X, MessageCircle, Star, UploadCloud } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { useSession } from "next-auth/react"

// --- 仮のデータ ---
const posts = [
  { id: 1, imageUrl: "https://picsum.photos/seed/wasemeshi1/400/400", caption: "ここの豚骨醤油ラーメン、本当に絶品！濃厚だけど後味はスッキリ。替え玉必須です。", restaurantId: "1", restaurantName: "ラーメン悟空" },
  { id: 2, imageUrl: "https://picsum.photos/seed/wasemeshi2/400/400", caption: "記念日にぴったりの雰囲気。特にカルボナーラが最高でした。", restaurantId: "2", restaurantName: "イタリアン酒場" },
  { id: 3, imageUrl: "https://picsum.photos/seed/wasemeshi3/400/400", caption: "食べ放題でこのクオリティはすごい！カルビがとろけます。", restaurantId: "3", restaurantName: "焼肉キング" },
  { id: 4, imageUrl: "https://picsum.photos/seed/wasemeshi4/400/400", caption: "日替わり定食が安くて美味しい。栄養バランスも良さそう。", restaurantId: "4", restaurantName: "和食処 さくら" },
  { id: 5, imageUrl: "https://picsum.photos/seed/wasemeshi5/400/400", caption: "勉強や読書に最適な静かなカフェ。コーヒーも本格的。", restaurantId: "5", restaurantName: "Cafe Beans" },
  { id: 6, imageUrl: "https://picsum.photos/seed/wasemeshi6/400/400", caption: "新しくオープンしたお店！これから開拓します。", restaurantId: "6", restaurantName: "新しいお店" },
];
const restaurants = [
  { value: "1", label: "ラーメン悟空" },
  { value: "2", label: "イタリアン酒場" },
  { value: "3", label: "焼肉キング" },
  { value: "4", label: "和食処 さくら" },
  { value: "5", label: "Cafe Beans" },
  { value: "6", label: "新しいお店" },
];

type Post = typeof posts[0];

// --- 新規投稿モーダルコンポーネント ---
function NewPostModal({ onClose }: { onClose: () => void }) {
  const [rating, setRating] = useState(0);

  const StarRating = ({ rating, setRating }: { rating: number; setRating: (r: number) => void; }) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn("h-8 w-8 cursor-pointer transition-colors", rating >= star ? "text-yellow-400 fill-yellow-400" : "text-gray-300 hover:text-yellow-300")} onClick={() => setRating(star)} />
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold mb-6 text-center">新規投稿</h2>
          <form className="space-y-8">
            <div>
              <Label className="text-lg font-semibold">① 写真</Label>
              <div className="mt-2 p-4 border-2 border-dashed rounded-lg">
                <Tabs defaultValue="food" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 mb-4">
                    <TabsTrigger value="food">料理</TabsTrigger>
                    <TabsTrigger value="drink">ドリンク</TabsTrigger>
                    <TabsTrigger value="exterior">内観/外観</TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="flex flex-col items-center justify-center text-center py-4">
                  <UploadCloud className="h-10 w-10 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500 mb-3">タップして写真を選択</p>
                  <Input id="picture" type="file" className="w-full max-w-xs" multiple />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="restaurant-search" className="text-lg font-semibold">② 飲食店</Label>
              <Input
                id="restaurant-search"
                list="restaurant-list"
                placeholder="お店を検索または入力..."
                className="mt-2"
              />
              <datalist id="restaurant-list">
                {restaurants.map((r) => (
                  <option key={r.value} value={r.label} />
                ))}
              </datalist>
            </div>

            <div>
              <Label className="text-lg font-semibold">③ 評価</Label>
              <div className="mt-2"><StarRating rating={rating} setRating={setRating} /></div>
            </div>

            <div>
              <Label htmlFor="comment" className="text-lg font-semibold">④ コメント</Label>
              <Textarea id="comment" placeholder="料理の感想やお店の雰囲気を共有しましょう！" className="mt-2 min-h-[100px]" />
            </div>

            <Button type="submit" className="w-full bg-[#900000] hover:bg-[#800000] text-lg py-6">投稿する</Button>
          </form>
        </div>
      </div>
    </div>
  );
}

// --- メインの検索ページコンポーネント ---
export default function SearchPage() {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  
  const { status } = useSession();
  // ▼▼▼ useRouterフックを初期化 ▼▼▼
  const router = useRouter();

  const openModal = (post: Post) => setSelectedPost(post);
  const closeModal = () => setSelectedPost(null);

  // ▼▼▼ 投稿ボタンの処理を修正 ▼▼▼
  const handlePostButtonClick = () => {
    if (status === "authenticated") {
      setIsPostModalOpen(true);
    } else {
      // 未ログインの場合は/loginページに遷移
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-[#900000] sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <h1 className="text-xl font-bold text-white text-center">わせメシ</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        <div className="grid grid-cols-3 gap-0.5">
          {posts.map((post) => (
            <div key={post.id} className="relative aspect-square cursor-pointer group" onClick={() => openModal(post)}>
              <img src={post.imageUrl} alt={post.caption} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
            </div>
          ))}
        </div>
      </main>

      <button onClick={handlePostButtonClick} className="fixed bottom-24 right-6 bg-[#900000] hover:bg-[#A00000] text-white p-4 rounded-full shadow-2xl transition-transform hover:scale-110 z-10">
        <Plus className="h-8 w-8" />
      </button>

      {selectedPost && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 border-b flex justify-between items-center"><h3 className="font-bold text-lg">{selectedPost.restaurantName}</h3><button onClick={closeModal} className="text-gray-500 hover:text-gray-800"><X className="h-6 w-6" /></button></div>
            <div className="relative aspect-square"><Image src={selectedPost.imageUrl} alt={selectedPost.caption} fill className="object-cover" /></div>
            <div className="p-4 space-y-3"><div className="flex items-start gap-2"><MessageCircle className="h-5 w-5 mt-0.5 text-gray-600 flex-shrink-0" /><p className="text-gray-800">{selectedPost.caption}</p></div><Link href={`/restaurants/${selectedPost.restaurantId}`} passHref><Button className="w-full bg-[#900000] hover:bg-[#800000]">このお店の詳細ページへ</Button></Link></div>
          </div>
        </div>
      )}

      {isPostModalOpen && <NewPostModal onClose={() => setIsPostModalOpen(false)} />}
    </div>
  );
}
