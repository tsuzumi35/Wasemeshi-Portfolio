"use client"

import { Search, MapPin, Clock, Utensils, Wifi, Coffee, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useState } from "react"

export default function HomePage() {
  const [showDetailedSearch, setShowDetailedSearch] = useState(false)

  const filterCategories = [
    { id: "genre", label: "ジャンル", icon: Utensils },
    { id: "budget", label: "予算", icon: Clock },
    { id: "area", label: "エリア", icon: MapPin },
  ]

  const specialConditions = [
    { id: "wifi", label: "WiFi・充電可能", icon: Wifi },
    { id: "longstay", label: "長時間滞在可能", icon: Clock },
    { id: "takeout", label: "テイクアウトあり", icon: Coffee },
  ]

  const sampleRestaurants = [
    {
      id: 1,
      name: "らーめん太郎",
      genre: "ラーメン",
      distance: "徒歩2分",
      rating: 4.2,
      budget: "～1,000円",
      images: ["/ramen-shop-exterior.jpg", "/ramen-tonkotsu-bowl.jpg", "/ramen-shop-exterior.jpg"],
    },
    {
      id: 2,
      name: "カフェ・ド・早稲田",
      genre: "カフェ",
      distance: "徒歩3分",
      rating: 4.5,
      budget: "1,000～2,000円",
      images: ["/cozy-cafe-interior.png", "/cozy-cafe-interior.png", "/cozy-cafe-interior.png"],
    },
    {
      id: 3,
      name: "定食屋まる",
      genre: "定食",
      distance: "徒歩5分",
      rating: 4.0,
      budget: "～1,500円",
      images: [
        "/japanese-teishoku-restaurant.jpg",
        "/japanese-teishoku-restaurant.jpg",
        "/japanese-teishoku-restaurant.jpg",
      ],
    },
    {
      id: 4,
      name: "イタリアン・ベラ",
      genre: "イタリアン",
      distance: "徒歩4分",
      rating: 4.3,
      budget: "2,000～3,000円",
      images: ["/italian-restaurant-pasta.png", "/italian-restaurant-pasta.png", "/italian-restaurant-pasta.png"],
    },
  ]

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Header */}
      <header className="bg-white border-b border-border px-4 py-3">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold text-[#8B0000] text-center">わせメシ</h1>
        </div>
      </header>

      <div className="relative bg-gradient-to-b from-gray-50 to-white py-1.5 px-4">
        <div className="max-w-md mx-auto">
          {/* Search Bar */}
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <Input
              type="text"
              placeholder="店名・料理名で検索"
              className="pl-10 pr-4 py-3 text-base border-2 border-gray-200 focus:border-[#8B0000] focus:ring-[#8B0000]"
            />
          </div>
        </div>
      </div>

      <div className="px-4 py-2">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3">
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

          <div className="grid grid-cols-3 gap-3 mb-4">
            {filterCategories.map((category) => {
              const Icon = category.icon
              return (
                <Link key={category.id} href={`/restaurants?filter=${category.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-[#8B0000] leading-[0rem] py-0">
                    <CardContent className="p-1.5 text-center">
                      <Icon className="h-4 w-4 mx-auto mb-1 text-[#8B0000]" />
                      <span className="text-xs font-medium text-gray-700">{category.label}</span>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>

          {showDetailedSearch && (
            <div className="space-y-2 mb-4">
              {specialConditions.map((condition) => {
                const Icon = condition.icon
                return (
                  <Link key={condition.id} href={`/restaurants?special=${condition.id}`}>
                    <Card className="hover:shadow-sm transition-shadow cursor-pointer border hover:border-[#8B0000]">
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

      <div className="px-4 py-2 gap-0">
        <div className="max-w-md mx-auto">
          <h3 className="text-base font-medium text-gray-900 mb-3">お店一覧</h3>
          <div className="space-y-4">
            {sampleRestaurants.map((restaurant) => (
              <Link key={restaurant.id} href={`/restaurants/${restaurant.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      {restaurant.images.map((image, index) => (
                        <div key={index} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                          <img
                            src={image || "/placeholder.svg"}
                            alt={`${restaurant.name} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium text-gray-900 text-base">{restaurant.name}</h4>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-medium text-[#8B0000]">★{restaurant.rating}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="text-xs px-2 py-1">
                          {restaurant.genre}
                        </Badge>
                        <span className="text-sm text-gray-600">{restaurant.distance}</span>
                        <span className="text-sm text-gray-600">{restaurant.budget}</span>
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
