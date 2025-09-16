"use client"

import { ArrowLeft, MapPin, Star, Bookmark, Filter, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import Image from "next/image"
import { useState, useMemo } from "react"

// Mock data for restaurants
const mockRestaurants = [
  {
    id: 1,
    name: "早稲田ラーメン横丁",
    genre: "ラーメン",
    distance: 120,
    walkTime: 2,
    rating: 4.2,
    reviewCount: 156,
    bookmarkCount: 89,
    lunchPrice: "800-1200",
    dinnerPrice: "1000-1500",
    closedDay: "日曜日",
    images: ["/ramen-shop-exterior.jpg"],
    isBookmarked: false,
    area: "早稲田",
    priceRange: "～1,000円",
  },
  {
    id: 2,
    name: "カフェ・ド・早稲田",
    genre: "カフェ",
    distance: 85,
    walkTime: 1,
    rating: 4.5,
    reviewCount: 203,
    bookmarkCount: 142,
    lunchPrice: "1000-1500",
    dinnerPrice: "1500-2000",
    closedDay: "月曜日",
    images: ["/cozy-cafe-interior.png"],
    isBookmarked: true,
    area: "早稲田",
    priceRange: "1,000～2,000円",
  },
  {
    id: 3,
    name: "大隈食堂",
    genre: "定食",
    distance: 200,
    walkTime: 3,
    rating: 3.8,
    reviewCount: 89,
    bookmarkCount: 45,
    lunchPrice: "600-900",
    dinnerPrice: "800-1200",
    closedDay: "土日",
    images: ["/japanese-teishoku-restaurant.jpg"],
    isBookmarked: false,
    area: "大隈講堂前",
    priceRange: "～1,000円",
  },
  {
    id: 4,
    name: "イタリアン・ベラヴィスタ",
    genre: "イタリアン",
    distance: 150,
    walkTime: 2,
    rating: 4.7,
    reviewCount: 324,
    bookmarkCount: 198,
    lunchPrice: "1200-1800",
    dinnerPrice: "2500-3500",
    closedDay: "火曜日",
    images: ["/italian-restaurant-pasta.png"],
    isBookmarked: true,
    area: "高田馬場",
    priceRange: "2,000～3,000円",
  },
  {
    id: 5,
    name: "焼肉 早稲田牛",
    genre: "焼肉",
    distance: 180,
    walkTime: 2,
    rating: 4.1,
    reviewCount: 167,
    bookmarkCount: 76,
    lunchPrice: "1500-2000",
    dinnerPrice: "3000-4000",
    closedDay: "水曜日",
    images: ["/yakiniku-grilled-meat-restaurant.jpg"],
    isBookmarked: false,
    area: "高田馬場",
    priceRange: "3,000円～",
  },
]

export default function RestaurantsPage() {
  const [showFilters, setShowFilters] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("")
  const [selectedArea, setSelectedArea] = useState("")
  const [selectedPriceRange, setSelectedPriceRange] = useState("")
  const [sortBy, setSortBy] = useState("distance")

  const filteredAndSortedRestaurants = useMemo(() => {
    const filtered = mockRestaurants.filter((restaurant) => {
      const matchesSearch =
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.genre.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesGenre = !selectedGenre || restaurant.genre === selectedGenre
      const matchesArea = !selectedArea || restaurant.area === selectedArea
      const matchesPriceRange = !selectedPriceRange || restaurant.priceRange === selectedPriceRange

      return matchesSearch && matchesGenre && matchesArea && matchesPriceRange
    })

    // Sort restaurants
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating
        case "distance":
          return a.distance - b.distance
        case "bookmarks":
          return b.bookmarkCount - a.bookmarkCount
        default:
          return a.distance - b.distance
      }
    })

    return filtered
  }, [searchQuery, selectedGenre, selectedArea, selectedPriceRange, sortBy])

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedGenre("")
    setSelectedArea("")
    setSelectedPriceRange("")
    setSortBy("distance")
  }

  const hasActiveFilters = searchQuery || selectedGenre || selectedArea || selectedPriceRange

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border px-4 py-3 sticky top-0 z-10">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="p-2">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">お店一覧</h1>
          <Button variant="ghost" size="sm" className="p-2" onClick={() => setShowFilters(!showFilters)}>
            <Filter className={`h-5 w-5 ${hasActiveFilters ? "text-[#8B0000]" : "text-gray-600"}`} />
          </Button>
        </div>
      </header>

      <div className="px-4 py-3 bg-white border-b border-border">
        <div className="max-w-md mx-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <Input
              type="text"
              placeholder="店名・料理名で検索"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 text-sm border-2 border-gray-200 focus:border-[#8B0000] focus:ring-[#8B0000]"
            />
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="px-4 py-4 bg-gray-50 border-b border-border">
          <div className="max-w-md mx-auto space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">絞り込み条件</h3>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-xs text-[#8B0000] hover:text-[#8B0000] p-1"
                >
                  <X className="h-3 w-3 mr-1" />
                  クリア
                </Button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-600 mb-1 block">ジャンル</label>
                <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="選択" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ラーメン">ラーメン</SelectItem>
                    <SelectItem value="カフェ">カフェ</SelectItem>
                    <SelectItem value="定食">定食</SelectItem>
                    <SelectItem value="イタリアン">イタリアン</SelectItem>
                    <SelectItem value="焼肉">焼肉</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-gray-600 mb-1 block">エリア</label>
                <Select value={selectedArea} onValueChange={setSelectedArea}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="選択" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="早稲田">早稲田</SelectItem>
                    <SelectItem value="高田馬場">高田馬場</SelectItem>
                    <SelectItem value="大隈講堂前">大隈講堂前</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-gray-600 mb-1 block">予算</label>
                <Select value={selectedPriceRange} onValueChange={setSelectedPriceRange}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="選択" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="～1,000円">～1,000円</SelectItem>
                    <SelectItem value="1,000～2,000円">1,000～2,000円</SelectItem>
                    <SelectItem value="2,000～3,000円">2,000～3,000円</SelectItem>
                    <SelectItem value="3,000円～">3,000円～</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-gray-600 mb-1 block">並び順</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distance">距離順</SelectItem>
                    <SelectItem value="rating">評価順</SelectItem>
                    <SelectItem value="bookmarks">人気順</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 py-3 bg-gray-50">
        <div className="max-w-md mx-auto">
          <p className="text-sm text-gray-600">
            早稲田大学周辺 • {filteredAndSortedRestaurants.length}件のお店
            {hasActiveFilters && <span className="text-[#8B0000] ml-1">（絞り込み中）</span>}
          </p>
        </div>
      </div>

      <div className="px-4 py-2">
        <div className="max-w-md mx-auto space-y-3">
          {filteredAndSortedRestaurants.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">条件に合うお店が見つかりませんでした</p>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="mt-2 text-[#8B0000] border-[#8B0000] bg-transparent"
              >
                条件をクリア
              </Button>
            </div>
          ) : (
            filteredAndSortedRestaurants.map((restaurant) => (
              <Link key={restaurant.id} href={`/restaurants/${restaurant.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border hover:border-[#8B0000]/20">
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      {/* Restaurant Image */}
                      <div className="flex-shrink-0">
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                          <Image
                            src={restaurant.images[0] || "/placeholder.svg"}
                            alt={restaurant.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>

                      {/* Restaurant Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-1">
                          <h3 className="font-semibold text-gray-900 text-sm truncate pr-2">{restaurant.name}</h3>
                          <Button variant="ghost" size="sm" className="p-1 h-auto flex-shrink-0">
                            <Bookmark
                              className={`h-4 w-4 ${
                                restaurant.isBookmarked ? "fill-[#8B0000] text-[#8B0000]" : "text-gray-400"
                              }`}
                            />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs px-2 py-0.5">
                            {restaurant.genre}
                          </Badge>
                          <div className="flex items-center text-xs text-gray-500">
                            <MapPin className="h-3 w-3 mr-1" />
                            {restaurant.distance}m • 徒歩{restaurant.walkTime}分
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex items-center">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                            <span className="text-xs font-medium text-gray-700">{restaurant.rating}</span>
                            <span className="text-xs text-gray-500 ml-1">({restaurant.reviewCount})</span>
                          </div>
                          <div className="flex items-center text-xs text-gray-500">
                            <Bookmark className="h-3 w-3 mr-1" />
                            {restaurant.bookmarkCount}
                          </div>
                        </div>

                        <div className="text-xs text-gray-600">
                          <div className="flex justify-between">
                            <span>ランチ: ¥{restaurant.lunchPrice}</span>
                            <span>定休日: {restaurant.closedDay}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Load More Button */}
      {filteredAndSortedRestaurants.length > 0 && (
        <div className="px-4 py-6">
          <div className="max-w-md mx-auto">
            <Button
              variant="outline"
              className="w-full border-[#8B0000] text-[#8B0000] hover:bg-[#8B0000] hover:text-white bg-transparent"
            >
              さらに読み込む
            </Button>
          </div>
        </div>
      )}

      {/* Bottom Padding for Navigation */}
      <div className="h-16"></div>
    </div>
  )
}
