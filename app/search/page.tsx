import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

// 仮のデータ。将来的にはデータベースから取得します。
const posts = [
  { id: 1, imageUrl: "/ramen-shop-exterior.jpg", caption: "絶品ラーメン！" },
  { id: 2, imageUrl: "/italian-restaurant-pasta.png", caption: "おしゃれなイタリアン" },
  { id: 3, imageUrl: "/yakiniku-grilled-meat-restaurant.jpg", caption: "焼肉最高！" },
  { id: 4, imageUrl: "/japanese-teishoku-restaurant.jpg", caption: "和食ランチ" },
  { id: 5, imageUrl: "/cozy-cafe-interior.png", caption: "落ち着くカフェ" },
  { id: 6, imageUrl: "/placeholder.jpg", caption: "新しいお店" },
];

export default function SearchPage() {
  return (
    <div className="bg-background">
      <div className="grid grid-cols-3 gap-0.5">
        {posts.map((post) => (
          <div key={post.id} className="relative aspect-square">
            <Image
              src={post.imageUrl}
              alt={post.caption}
              fill
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <Link href="/post/new">
        <button className="fixed bottom-24 right-6 bg-primary text-primary-foreground p-4 rounded-full shadow-lg">
          <Plus className="h-6 w-6" />
        </button>
      </Link>
    </div>
  );
}
