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
  ChevronLeft,
  ArrowUpDown,
  SlidersHorizontal,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { sampleRestaurants } from "@/lib/data"
import { useState, useEffect, useRef } from "react"
import { Check, Filter } from "lucide-react"
import { SunIcon } from "@/components/icons/SunIcon"
import { MoonIcon } from "@/components/icons/MoonIcon"

export default function HomePage() {
  const [showDetailedSearch, setShowDetailedSearch] = useState(false)
  const [showGenreDropdown, setShowGenreDropdown] = useState(false)
  const [showAreaDropdown, setShowAreaDropdown] = useState(false)
  const [showBudgetDropdown, setShowBudgetDropdown] = useState(false)
  const [showMenuDropdown, setShowMenuDropdown] = useState(false)
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)
  const [selectedSubGenre, setSelectedSubGenre] = useState<string | null>(null)
  const [selectedArea, setSelectedArea] = useState<string | null>(null)
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([])
  const [showBookmarksPage, setShowBookmarksPage] = useState(false)
  const [showContactPage, setShowContactPage] = useState(false)
  const [budgetType, setBudgetType] = useState<"lunch" | "dinner">("lunch")
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [selectedBudget, setSelectedBudget] = useState<{
    lunch: { min: string; max: string }
    dinner: { min: string; max: string }
  }>({
    lunch: { min: "", max: "" },
    dinner: { min: "", max: "" },
  })
  const genreRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const budgetRef = useRef<HTMLDivElement>(null)
  const detailedRef = useRef<HTMLDivElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const [showSummaryDropdown, setShowSummaryDropdown] = useState(false)
  const [sortBy, setSortBy] = useState<"distance" | "rating">("distance")
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const sortRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (genreRef.current && !genreRef.current.contains(event.target as Node)) {
        setShowGenreDropdown(false)
      }
      if (areaRef.current && !areaRef.current.contains(event.target as Node)) {
        setShowAreaDropdown(false)
      }
      if (budgetRef.current && !budgetRef.current.contains(event.target as Node)) {
        setShowBudgetDropdown(false)
      }
      if (detailedRef.current && !detailedRef.current.contains(event.target as Node)) {
        setShowDetailedSearch(false)
      }
      if (summaryRef.current && !summaryRef.current.contains(event.target as Node)) {
        setShowSummaryDropdown(false)
      }
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setShowSortDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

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

  const areaOptions = ["早稲田・戸山"]

  const subGenres: { [key: string]: string[] } = {
    日本食: ["定食", "洋食", "カレー", "丼物", "粉もの", "寿司"],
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
    {
      id: "genre",
      label: "ジャンル",
      icon: Utensils,
      onClick: () => {
        setShowGenreDropdown(!showGenreDropdown)
        setShowAreaDropdown(false)
        setShowBudgetDropdown(false)
      },
    },
    {
      id: "budget",
      label: "予算",
      icon: Clock,
      onClick: () => {
        setShowBudgetDropdown(!showBudgetDropdown)
        setShowGenreDropdown(false)
        setShowAreaDropdown(false)
      },
    },
    {
      id: "area",
      label: "エリア",
      icon: MapPin,
      onClick: () => {
        setShowAreaDropdown(!showAreaDropdown)
        setShowGenreDropdown(false)
        setShowBudgetDropdown(false)
      },
    },
  ]

  const specialConditions = [
    { id: "charging", label: "充電可能", icon: Zap },
    { id: "takeout", label: "テイクアウトあり", icon: ShoppingBag },
    { id: "wifi", label: "無料Wi-Fiあり", icon: Wifi },
  ]

  const filteredRestaurants = sampleRestaurants.filter((restaurant) => {
    // Genre filter
    if (selectedGenre && restaurant.genre !== selectedGenre) {
      return false
    }

    // Sub-genre filter
    if (selectedSubGenre && (!restaurant.subGenres || !restaurant.subGenres.includes(selectedSubGenre))) {
      return false
    }

    // Lunch budget filter
    const lunchMin = selectedBudget.lunch.min ? parseInt(selectedBudget.lunch.min, 10) : null
    const lunchMax = selectedBudget.lunch.max ? parseInt(selectedBudget.lunch.max, 10) : null
    if (lunchMin !== null && restaurant.lunch.max < lunchMin) {
      return false
    }
    if (lunchMax !== null && restaurant.lunch.min > lunchMax) {
      return false
    }

    // Dinner budget filter
    const dinnerMin = selectedBudget.dinner.min ? parseInt(selectedBudget.dinner.min, 10) : null
    const dinnerMax = selectedBudget.dinner.max ? parseInt(selectedBudget.dinner.max, 10) : null
    if (dinnerMin !== null && restaurant.dinner.max < dinnerMin) {
      return false
    }
    if (dinnerMax !== null && restaurant.dinner.min > dinnerMax) {
      return false
    }

    // Conditions filter
    if (selectedConditions.length > 0) {
      if (!selectedConditions.every((cond) => restaurant.conditions?.includes(cond))) {
        return false
      }
    }

    return true
  })

  const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
    if (sortBy === "rating") {
      return b.rating - a.rating
    }
    return a.distance - b.distance
  })

  const handleToggleBookmark = (e: React.MouseEvent, restaurantId: number) => {
    e.stopPropagation()
    e.preventDefault()
    setBookmarkedIds((prev) =>
      prev.includes(restaurantId) ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId],
    )
  }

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

  const handleAreaSelect = (area: string) => {
    setSelectedArea(selectedArea === area ? null : area)
    setShowAreaDropdown(false)
  }

  const handleConditionToggle = (conditionId: string) => {
    setSelectedConditions((prev) =>
      prev.includes(conditionId) ? prev.filter((id) => id !== conditionId) : [...prev, conditionId],
    )
  }

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>, type: "min" | "max") => {
    const value = e.target.value
    setSelectedBudget((prev) => ({
      ...prev,
      [budgetType]: {
        ...prev[budgetType],
        [type]: value,
      },
    }))
  }

  const handleMainGenreClick = () => {
    setSelectedGenre(null)
    setSelectedSubGenre(null)
  }

  const bookmarkedRestaurants = sampleRestaurants.filter((r) => bookmarkedIds.includes(r.id))

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert("お問い合わせありがとうございます。")
    setShowContactPage(false)
  }

  const handleClearAll = () => {
    setSelectedGenre(null)
    setSelectedSubGenre(null)
    setSelectedArea(null)
    setSelectedBudget({
      lunch: { min: "", max: "" },
      dinner: { min: "", max: "" },
    })
    setSelectedConditions([])
    setShowSummaryDropdown(false)
  }

  const appliedCount = (() => {
    let count = 0
    if (selectedGenre) count += 1
    if (selectedSubGenre) count += 1
    if (selectedArea) count += 1
    if (selectedBudget.lunch.min || selectedBudget.lunch.max) count += 1
    if (selectedBudget.dinner.min || selectedBudget.dinner.max) count += 1
    count += selectedConditions.length
    return count
  })()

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

  if (showBookmarksPage) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] pb-16">
        <header className="bg-[#F5F5F7] border-b border-border px-4 py-3 sticky top-0 z-10">
          <div className="max-w-md mx-auto flex items-center">
            <Button variant="ghost" size="sm" onClick={() => setShowBookmarksPage(false)} className="mr-2 -ml-2">
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <h1 className="text-xl font-bold text-center flex-1 mr-8">ブックマーク一覧</h1>
          </div>
        </header>
        <div className="px-4 py-4">
          <div className="max-w-md mx-auto">
            {bookmarkedRestaurants.length > 0 ? (
              <div className="space-y-4">
                {bookmarkedRestaurants.map((restaurant) => (
                  <Link key={restaurant.id} href={`/restaurants/${restaurant.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer leading-7 py-0 px-0">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-bold text-gray-900 text-base mb-1">{restaurant.name}</h4>
                            <div className="text-sm text-gray-600">
                              現在地から250m（3分）
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-1 h-auto"
                            onClick={(e) => handleToggleBookmark(e, restaurant.id)}
                          >
                            <Bookmark
                              className={`h-5 w-5 ${
                                bookmarkedIds.includes(restaurant.id) ? "text-yellow-400 fill-current" : "text-gray-400"
                              }`}
                            />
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
                                  className={`h-4 w-4 ${
                                    i < Math.floor(restaurant.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                                  }`}
                                />
                              ))}
                              <span className="text-sm font-medium ml-1">{restaurant.rating.toFixed(1)}</span>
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

                            <div className="text-sm">
                              <SunIcon className="h-4 w-4 inline-block mr-1" />
                              <span className="text-gray-600">
                                {restaurant.lunch.min.toLocaleString()}〜{restaurant.lunch.max.toLocaleString()}円
                              </span>
                            </div>
                            <div className="text-sm">
                              <MoonIcon className="h-4 w-4 inline-block mr-1" />
                              <span className="text-gray-600">
                                {restaurant.dinner.min.toLocaleString()}〜
                                {restaurant.dinner.max.toLocaleString()}円
                              </span>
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
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">ブックマークされたお店はありません。</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-16">
      {/* Header */}
      <header className="bg-[#900000] border-b border-border px-4 py-3">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold text-white text-center">わせメシ</h1>
        </div>
      </header>

      <div className="relative bg-[#F5F5F7] py-1 px-4">
        <div className="max-w-md mx-auto">
          {/* Search Bar */}
          <div className="flex gap-2 mb-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="キーワード・料理名で検索"
                className="pl-10 pr-4 py-3 text-base border-2 border-gray-200 focus:border-[#8B0000] focus:ring-[#8B0000] bg-white"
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
                    <div
                      className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-50"
                      onClick={() => {
                        setShowBookmarksPage(true)
                        setShowMenuDropdown(false)
                      }}
                    >
                      ブックマーク一覧
                    </div>
                    <div
                      className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-50"
                      onClick={() => {
                        setShowContactPage(true)
                        setShowMenuDropdown(false)
                      }}
                    >
                      お問い合わせ
                    </div>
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
            <h3 className="text-sm font-bold text-gray-900">条件からさがす</h3>
            <div className="flex items-center gap-2">
              <div className="relative" ref={summaryRef}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSummaryDropdown(!showSummaryDropdown)}
                  className="text-xs px-3 py-1 h-7 relative"
                >
                  <span className="relative inline-flex">
                    <SlidersHorizontal className="h-3.5 w-3.5 mr-1 text-gray-700" />
                    {appliedCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center rounded-full bg-[#8B0000] text-white text-[9px] leading-none h-3 min-w-3">
                        {appliedCount}
                      </span>
                    )}
                  </span>
                </Button>

                {showSummaryDropdown && (
                  <div className="absolute right-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                    <div className="p-2 space-y-2 max-h-80 overflow-auto text-sm">
                      <div className="font-medium text-gray-800">選択中の条件</div>
                      <div className="space-y-1 text-gray-700">
                        {(selectedGenre || selectedSubGenre) && (
                          <div>
                            <span className="text-gray-500">ジャンル：</span>
                            <span>{selectedGenre}{selectedSubGenre ? ` / ${selectedSubGenre}` : ""}</span>
                          </div>
                        )}
                        {selectedArea && (
                          <div>
                            <span className="text-gray-500">エリア：</span>
                            <span>{selectedArea}</span>
                          </div>
                        )}
                        {(selectedBudget.lunch.min || selectedBudget.lunch.max) && (
                          <div>
                            <span className="text-gray-500"><SunIcon className="h-4 w-4 inline-block mr-1" /> ランチ：</span>
                            <span>
                              {selectedBudget.lunch.min || "下限なし"}〜{selectedBudget.lunch.max || "上限なし"} 円
                            </span>
                          </div>
                        )}
                        {(selectedBudget.dinner.min || selectedBudget.dinner.max) && (
                          <div>
                            <span className="text-gray-500"><MoonIcon className="h-4 w-4 inline-block mr-1" /> ディナー：</span>
                            <span>
                              {selectedBudget.dinner.min || "下限なし"}〜{selectedBudget.dinner.max || "上限なし"} 円
                            </span>
                          </div>
                        )}
                        {selectedConditions.length > 0 && (
                          <div>
                            <span className="text-gray-500">条件：</span>
                            <span>
                              {selectedConditions
                                .map((id) => specialConditions.find((c) => c.id === id)?.label || id)
                                .join("、")}
                            </span>
                          </div>
                        )}
                        {appliedCount === 0 && <div className="text-gray-400">未選択</div>}
                      </div>
                      <div className="pt-2 border-t flex items-center justify-between">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-gray-700" onClick={handleClearAll}>
                          全てクリア
                        </Button>
                        <Button variant="default" size="sm" className="h-7 text-xs bg-[#8B0000] hover:bg-[#8B0000]/90" onClick={() => setShowSummaryDropdown(false)}>
                          閉じる
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" ref={detailedRef}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDetailedSearch(!showDetailedSearch)}
                className="text-xs px-3 py-1 h-7"
              >
                詳細条件
                <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${showDetailedSearch ? "rotate-180" : ""}`} />
              </Button>

              {showDetailedSearch && (
                <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                  <div className="py-1 max-h-64 overflow-auto">
                    {specialConditions.map((condition) => {
                      const Icon = condition.icon
                      const isSelected = selectedConditions.includes(condition.id)
                      return (
                        <button
                          key={condition.id}
                          onClick={() => handleConditionToggle(condition.id)}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 ${
                            isSelected ? "text-[#8B0000]" : "text-gray-700"
                          }`}
                        >
                          <Icon className={`h-4 w-4 ${isSelected ? "text-[#8B0000]" : "text-gray-500"}`} />
                          <span className="flex-1 text-left">{condition.label}</span>
                          {isSelected && <Check className="h-4 w-4 text-[#8B0000]" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-2">
            {filterCategories.map((category) => {
              const Icon = category.icon
              return (
                <div
                  key={category.id}
                  className="relative"
                  ref={
                    category.id === "genre"
                      ? genreRef
                      : category.id === "area"
                        ? areaRef
                        : category.id === "budget"
                          ? budgetRef
                          : null
                  }
                >
                  <Card
                    className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-[#8B0000] leading-[0rem] py-[px] rounded-full"
                    onClick={category.onClick}
                  >
                    <CardContent className="p-1 text-center">
                      <Icon className="h-3 w-3 mx-auto mb-0.5 text-[#8B0000]" />
                      <span className="text-xs font-bold text-gray-700 leading-4">{category.label}</span>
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

                  {category.id === "area" && showAreaDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                      {areaOptions.map((area) => (
                        <div
                          key={area}
                          className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 ${
                            selectedArea === area ? "bg-[#8B0000] text-white" : ""
                          }`}
                          onClick={() => handleAreaSelect(area)}
                        >
                          {area}
                        </div>
                      ))}
                    </div>
                  )}

                  {category.id === "budget" && showBudgetDropdown && (
                    <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-64">
                      <div className="p-2">
                        <div className="flex mb-2 border-b">
                          <button
                            className={`flex-1 py-1 text-sm font-medium ${
                              budgetType === "lunch"
                                ? "text-[#8B0000] border-b-2 border-[#8B0000]"
                                : "text-gray-500"
                            }`}
                            onClick={() => setBudgetType("lunch")}
                          >
                            <SunIcon className="h-4 w-4 inline-block mr-1" /> ランチ
                          </button>
                          <button
                            className={`flex-1 py-1 text-sm font-medium ${
                              budgetType === "dinner"
                                ? "text-[#8B0000] border-b-2 border-[#8B0000]"
                                : "text-gray-500"
                            }`}
                            onClick={() => setBudgetType("dinner")}
                          >
                            <MoonIcon className="h-4 w-4 inline-block mr-1" /> ディナー
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            placeholder="下限なし"
                            value={selectedBudget[budgetType].min}
                            onChange={(e) => handleBudgetChange(e, "min")}
                            className="text-sm"
                          />
                          <span>〜</span>
                          <Input
                            type="number"
                            placeholder="上限なし"
                            value={selectedBudget[budgetType].max}
                            onChange={(e) => handleBudgetChange(e, "max")}
                            className="text-sm"
                          />
                        </div>
                      </div>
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
                    className="text-xs px-3 py-1 h-6 whitespace-nowrap bg-[#8B0000] text-white hover:bg-[#8B0000]/90 rounded-full"
                  >
                    {selectedGenre}
                  </Button>
                  {subGenres[selectedGenre].map((subGenre) => (
                    <Button
                      key={subGenre}
                      variant={selectedSubGenre === subGenre ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSubGenreSelect(subGenre)}
                      className={`text-xs px-3 py-1 h-6 whitespace-nowrap rounded-full ${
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

          {/* Removed old grid for detailed search; now using dropdown */}
        </div>
      </div>

      <div className="px-4 py-1">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-gray-900">お店一覧</h3>
            <div className="relative" ref={sortRef}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="text-xs px-3 py-1 h-7"
              >
                <ArrowUpDown className="h-3.5 w-3.5 mr-1 text-gray-700" />
                {sortBy === "distance" ? "近い順" : "評価の高い順"}
                <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${showSortDropdown ? "rotate-180" : ""}`} />
              </Button>
              {showSortDropdown && (
                <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setSortBy("distance")
                        setShowSortDropdown(false)
                      }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${
                        sortBy === "distance" ? "text-[#8B0000]" : "text-gray-700"
                      }`}
                    >
                      近い順
                    </button>
                    <button
                      onClick={() => {
                        setSortBy("rating")
                        setShowSortDropdown(false)
                      }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${
                        sortBy === "rating" ? "text-[#8B0000]" : "text-gray-700"
                      }`}
                    >
                      評価の高い順
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-4">
            {sortedRestaurants.map((restaurant) => (
              <Link key={restaurant.id} href={`/restaurants/${restaurant.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer leading-7 py-0 px-0">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-[7rem_1fr] gap-3">
                      {/* Image */}
                      <div className="flex-shrink-0 w-28 h-28 rounded-md overflow-hidden bg-gray-200">
                        <img
                          src={restaurant.images[0] || "/placeholder.svg"}
                          alt={`${restaurant.name}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex flex-col gap-2 overflow-hidden pb-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-gray-900 text-sm truncate pr-2">{restaurant.name}</h4>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-1 h-auto flex-shrink-0"
                            onClick={(e) => handleToggleBookmark(e, restaurant.id)}
                          >
                            <Bookmark
                              className={`h-5 w-5 ${
                                bookmarkedIds.includes(restaurant.id) ? "text-yellow-400 fill-current" : "text-gray-400"
                              }`}
                            />
                          </Button>
                        </div>

                        <div className="space-y-1">
                          {/* 2nd line: rating (with reviews) + distance/time */}
                          <div className="flex items-baseline gap-x-1 leading-tight">
                            <div className="flex items-center gap-1.5 text-gray-800 flex-shrink-0 text-xs">
                              <Star className="h-4 w-4 text-yellow-400 fill-current flex-none" />
                              <span className="font-medium">{`${restaurant.rating.toFixed(1)}（${restaurant.bookmarks}件）`}</span>
                            </div>
                            <div className="flex items-center gap-1 text-gray-600 truncate text-[11px]">
                              <MapPin className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">{`${restaurant.distance}m（徒歩${restaurant.walkTime}分）`}</span>
                            </div>
                          </div>

                          {/* 3rd line: budgets (existing icons/values) */}
                          <div className="flex items-center gap-x-2 text-[11px]">
                            <div className="flex items-center gap-1 text-gray-600">
                              <SunIcon className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">
                                {restaurant.lunch.min.toLocaleString()}〜{restaurant.lunch.max.toLocaleString()}円
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-gray-600">
                              <MoonIcon className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">
                                {restaurant.dinner.min.toLocaleString()}〜{restaurant.dinner.max.toLocaleString()}円
                              </span>
                            </div>
                          </div>
                          {/* 4th line: genre */}
                          <div className="text-gray-700 flex items-center gap-1 text-[11px]">
                            <Utensils className="h-3 w-3 text-gray-600" />
                            <span className="truncate">{restaurant.genre}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}