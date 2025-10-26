"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// 仮のレストランデータ
const restaurants = [
  { id: "1", name: "ラーメン悟空" },
  { id: "2", name: "イタリアン酒場" },
  { id: "3", name: "焼肉キング" },
];

function StarRating({
  rating,
  setRating,
}: {
  rating: number;
  setRating: (rating: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "h-8 w-8 cursor-pointer transition-colors",
            rating >= star
              ? "text-yellow-400 fill-yellow-400"
              : "text-muted-foreground hover:text-yellow-300"
          )}
          onClick={() => setRating(star)}
        />
      ))}
    </div>
  );
}

export default function NewPostPage() {
  const [rating, setRating] = useState(0);

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">新規投稿</h1>
      <form className="space-y-8">
        <div>
          <Label className="text-lg font-semibold">① 写真</Label>
          <div className="mt-2 p-4 border-2 border-dashed rounded-lg">
            <Tabs defaultValue="food">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="food">料理</TabsTrigger>
                <TabsTrigger value="drink">ドリンク</TabsTrigger>
                <TabsTrigger value="exterior">内観/外観</TabsTrigger>
              </TabsList>
            </Tabs>
            <Input id="picture" type="file" multiple />
          </div>
        </div>

        <div>
          <Label htmlFor="restaurant" className="text-lg font-semibold">
            ② 飲食店
          </Label>
          <Select>
            <SelectTrigger id="restaurant" className="mt-2">
              <SelectValue placeholder="お店を選択してください" />
            </SelectTrigger>
            <SelectContent>
              {restaurants.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-lg font-semibold">③ 評価</Label>
          <div className="mt-2">
            <StarRating rating={rating} setRating={setRating} />
          </div>
        </div>

        <div>
          <Label htmlFor="comment" className="text-lg font-semibold">
            ④ コメント
          </Label>
          <Textarea
            id="comment"
            placeholder="料理の感想やお店の雰囲気を共有しましょう！"
            className="mt-2"
          />
        </div>

        <Button type="submit" className="w-full">
          投稿する
        </Button>
      </form>
    </div>
  );
}
