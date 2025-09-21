"use client"

import {
  Search,
  MapPin,
  Clock,
  Utensils,
  Wifi,
  ChevronDown,
  Bookmark,
  Star,
  Zap,
  ShoppingBag,
  Menu,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useState } from "react"

export default function HomePage() {
  const [showDetailedSearch, setShowDetailedSearch] = useState(false)
  const [showGenreDropdown, setShowGenreDropdown] = useState(false)
  const [showMenuDropdown, setShowMenuDropdown] = useState(false)
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)
  const [selectedSubGenre, setSelectedSubGenre] = useState<string | null>(null)

  const genreOptions = [
    "日本食",
    "麺類",
    "中華料理",
    "フレンチ・イタリアン",
    "アジア料理",
    "チェーン店",
    "弁当",
    "カフェ",
    "パン・スイーツ",
    "居酒屋",
  ]

  const subGenres: { [key: string]: string[] } = {
    日本食: ["寿司", "丼物", "定食", "弁当", "粉もの", "洋食", "カレー"],
    麺類: ["ラーメン", "うどん・そば", "油そば"],
    中華料理: [],
    アジア料理: ["韓国料理", "インドカレー"],
    フレンチ・イタリアン: ["フレンチ", "イタリアン"],
    チェーン店: [],
    居酒屋: [],
    カフェ: ["カフェ", "喫茶", "コーヒーショップ"],
    パン・スイーツ: ["スイーツ", "和菓子", "ベーカリー"],
    弁当: [],
  }

  const filterCategories = [
    { id: "genre", label: "ジャンル", icon: Utensils, onClick: () => setShowGenreDropdown(!showGenreDropdown) },
    { id: "budget", label: "予算", icon: Clock },
    { id: "area", label: "エリア", icon: MapPin },
  ]

  const specialConditions = [
    { id: "charging", label: "充電可能", icon: Zap },
    { id: "takeout", label: "テイクアウトあり", icon: ShoppingBag },
    { id: "wifi", label: "無料Wi-Fiあり", icon: Wifi },
  ]

  const sampleRestaurants = [
    {
      id: 1,
      name: "らーめん太郎",
      genre: "麺類",
      distance: 150,
      walkTime: 2,
      rating: 4.2,
      bookmarks: 128,
      lunch: { min: 800, max: 1200 },
      dinner: { min: 1000, max: 1500 },
      closedDay: "月曜日",
      images: ["/ramen-shop-exterior.jpg", "/ramen-tonkotsu-bowl.jpg", "/ramen-shop-exterior.jpg"],
    },
    {
      id: 2,
      name: "カフェ・ド・早稲田",
      genre: "カフェ",
      distance: 220,
      walkTime: 3,
      rating: 4.5,
      bookmarks: 95,
      lunch: { min: 1000, max: 1800 },
      dinner: { min: 1200, max: 2500 },
      closedDay: "火曜日",
      images: ["/cozy-cafe-interior.png", "/cozy-cafe-interior.png", "/cozy-cafe-interior.png"],
    },
    {
      id: 3,
      name: "定食屋まる",
      genre: "日本食",
      distance: 380,
      walkTime: 5,
      rating: 4.0,
      bookmarks: 67,
      lunch: { min: 700, max: 1200 },
      dinner: { min: 900, max: 1800 },
      closedDay: "日曜日",
      images: [
        "/japanese-teishoku-restaurant.jpg",
        "/japanese-teishoku-restaurant.jpg",
        "/japanese-teishoku-restaurant.jpg",
      ],
    },
    {
      id: 4,
      name: "イタリアン・ベラ",
      genre: "フレンチ・イタリアン",
      distance: 300,
      walkTime: 4,
      rating: 4.3,
      bookmarks: 156,
      lunch: { min: 1500, max: 2500 },
      dinner: { min: 2500, max: 4000 },
      closedDay: "水曜日",
      images: ["/italian-restaurant-pasta.png", "/italian-restaurant-pasta.png", "/italian-restaurant-pasta.png"],
    },
  ]

  const filteredRestaurants = selectedGenre
    ? sampleRestaurants.filter((restaurant) => restaurant.genre === selectedGenre)
    : sampleRestaurants

  const handleGenreSelect = (genre: string) => {
    if (selectedGenre === genre) {
      setSelectedGenre(null)
      setSelectedSubGenre(null)
    } else {
      setSelectedGenre(genre)
      setSelectedSubGenre(null)
    }
    setShowGenreDropdown(false)
  }

  const handleSubGenreSelect = (subGenre: string) => {
    setSelectedSubGenre(selectedSubGenre === subGenre ? null : subGenre)
  }

  const handleMainGenreClick = () => {
    setSelectedGenre(null)
    setSelectedSubGenre(null)
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Header */}
      <header className="bg-white border-b border-border px-4 py-3">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold text-[#8B0000] text-center">わせメシ</h1>
        </div>
      </header>

      <div className="relative bg-gradient-to-b from-gray-50 to-white py-1 px-4">
        <div className="max-w-md mx-auto">
          {/* Search Bar */}
          <div className="flex gap-2 mb-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="店名・料理名で検索"
                className="pl-10 pr-4 py-3 text-base border-2 border-gray-200 focus:border-[#8B0000] focus:ring-[#8B0000]"
              />
            </div>
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowMenuDropdown(!showMenuDropdown)}
                className="px-3 h-auto border-2 border-gray-200 hover:border-[#8B0000] py-2"
              >
                <Menu className="h-5 w-5 text-gray-600" />
              </Button>
              {showMenuDropdown && (
                <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 w-48">
                  <div className="py-1">
                    <div className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">ブックマーク一覧</div>
                    <div className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">設定</div>
                    <div className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">マイページ</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-1">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-900">条件からさがす</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetailedSearch(!showDetailedSearch)}
              className="text-xs px-3 py-1 h-7"
            >
              詳細検索
              <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${showDetailedSearch ? "rotate-180" : ""}`} />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-2">
            {filterCategories.map((category) => {
              const Icon = category.icon
              return (
                <div key={category.id} className="relative">
                  <Card
                    className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-[#8B0000] leading-[0rem] py-[px]"
                    onClick={category.onClick}
                  >
                    <CardContent className="p-1 text-center">
                      <Icon className="h-3 w-3 mx-auto mb-0.5 text-[#8B0000]" />
                      <span className="text-xs font-medium text-gray-700 leading-4">{category.label}</span>
                    </CardContent>
                  </Card>

                  {category.id === "genre" && showGenreDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                      {genreOptions.map((genre) => (
                        <div
                          key={genre}
                          className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 ${
                            selectedGenre === genre ? "bg-[#8B0000] text-white" : ""
                          }`}
                          onClick={() => handleGenreSelect(genre)}
                        >
                          {genre}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {selectedGenre && subGenres[selectedGenre] && subGenres[selectedGenre].length > 0 && (
            <div className="mb-2">
              <div className="overflow-x-auto">
                <div className="flex gap-2 pb-2" style={{ minWidth: "max-content" }}>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleMainGenreClick}
                    className="text-xs px-3 py-1 h-6 whitespace-nowrap bg-[#8B0000] text-white hover:bg-[#8B0000]/90"
                  >
                    {selectedGenre}
                  </Button>
                  {subGenres[selectedGenre].map((subGenre) => (
                    <Button
                      key={subGenre}
                      variant={selectedSubGenre === subGenre ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSubGenreSelect(subGenre)}
                      className={`text-xs px-3 py-1 h-6 whitespace-nowrap ${
                        selectedSubGenre === subGenre
                          ? "bg-[#8B0000] text-white hover:bg-[#8B0000]/90"
                          : "hover:border-[#8B0000] hover:text-[#8B0000] bg-transparent"
                      }`}
                    >
                      {subGenre}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {showDetailedSearch && (
            <div className="space-y-2 mb-2">
              {specialConditions.map((condition) => {
                const Icon = condition.icon
                return (
                  <Link key={condition.id} href={`/restaurants?special=${condition.id}`}>
                    <Card className="hover:shadow-sm transition-shadow cursor-pointer border hover:border-[#8B0000] py-0">
                      <CardContent className="p-2 flex items-center">
                        <Icon className="h-4 w-4 mr-2 text-[#8B0000]" />
                        <span className="text-xs font-medium text-gray-700">{condition.label}</span>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-1">
        <div className="max-w-md mx-auto">
          <h3 className="text-base font-medium text-gray-900 mb-2">お店一覧</h3>
          <div className="space-y-4">
            {filteredRestaurants.map((restaurant) => (
              <Link key={restaurant.id} href={`/restaurants/${restaurant.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer leading-7 py-0 px-0">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-gray-900 text-base mb-1">{restaurant.name}</h4>
                        <div className="text-sm text-gray-600">
                          現在地から{restaurant.distance}m（徒歩{restaurant.walkTime}分）
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="p-1 h-auto">
                        <Bookmark className="h-4 w-4 text-gray-400" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-1 mb-3">
                      {restaurant.images.map((image, index) => (
                        <div key={index} className="aspect-square bg-gray-200 overflow-hidden">
                          <img
                            src={image || "/placeholder.svg"}
                            alt={`${restaurant.name} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < Math.floor(restaurant.rating) ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                            />
                          ))}
                          <span className="text-sm font-medium ml-1">{restaurant.rating}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bookmark className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{restaurant.bookmarks}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Utensils className="h-4 w-4 text-gray-600" />
                        <span className="text-sm text-gray-600">{restaurant.genre}</span>
                      </div>

                      <div className="flex gap-4">
                        <div className="text-sm">
                          <span className="font-medium">☀️</span>
                          <span className="text-gray-600 ml-1">
                            {restaurant.lunch.min.toLocaleString()}円〜{restaurant.lunch.max.toLocaleString()}円
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className="font-medium">🌙</span>
                          <span className="text-gray-600 ml-1">
                            {restaurant.dinner.min.toLocaleString()}円〜{restaurant.dinner.max.toLocaleString()}円
                          </span>
                        </div>
                      </div>

                      <div className="text-sm">
                        <span className="font-medium">定休日：</span>
                        <span className="text-gray-600">{restaurant.closedDay}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation Placeholder */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border px-4 py-2">
        <div className="max-w-md mx-auto flex justify-center">
          <p className="text-xs text-gray-500">早稲田大学周辺の飲食店情報</p>
        </div>
      </div>
    </div>
  )
}
