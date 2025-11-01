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
  ArrowUpDown,
  SlidersHorizontal,
  X,
  Coins, // Import Coins icon
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Restaurant } from "@/lib/types"
import { useState, useEffect, useRef } from "react"
import { Check, Filter } from "lucide-react"
import { SunIcon } from "@/components/icons/SunIcon"
import { MoonIcon } from "@/components/icons/MoonIcon"
import { Slider } from "@/components/ui/slider"
import { formatPriceRange, formatYen } from "@/lib/utils"
import { useBookmarks } from "@/lib/bookmark-context"
import { TagIcon } from "@/components/icons/TagIcon"
import { Badge } from "@/components/ui/badge"
// ▼▼▼ 認証機能のためにインポート ▼▼▼
import { useSession } from "next-auth/react"

export default function RestaurantList({ initialRestaurants, searchQuery }: { initialRestaurants: Restaurant[], searchQuery?: string }) {
  // ▼▼▼ 認証状態を取得 ▼▼▼
  const { status } = useSession()
  const router = useRouter()
  const [restaurants, setRestaurants] = useState<Restaurant[]>(initialRestaurants)
  const [inputValue, setInputValue] = useState(searchQuery || "")
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [distanceData, setDistanceData] = useState<google.maps.DistanceMatrixResponse | null>(null)
  const [showDetailedSearch, setShowDetailedSearch] = useState(false)
  const [showGenreDropdown, setShowGenreDropdown] = useState(false)
  const [showAreaDropdown, setShowAreaDropdown] = useState(false)
  const [showBudgetDropdown, setShowBudgetDropdown] = useState(false)
  const [showMenuDropdown, setShowMenuDropdown] = useState(false)
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)
  const [selectedSubGenre, setSelectedSubGenre] = useState<string | null>(null)
  const [selectedArea, setSelectedArea] = useState<string | null>(null)
  const { bookmarkedIds, toggleBookmark, isBookmarked } = useBookmarks()
  const [budgetType, setBudgetType] = useState<"lunch" | "dinner">("lunch")
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [selectedBudget, setSelectedBudget] = useState<{
    lunch: [number, number]
    dinner: [number, number]
  }>({
    lunch: [0, 1500],
    dinner: [0, 3000],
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
    setRestaurants(initialRestaurants);
  }, [initialRestaurants]);

  useEffect(() => {
    setInputValue(searchQuery || "")
  }, [searchQuery])

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.error("Error getting user location:", error)
          // Fallback or error handling
        },
      )
    }
  }, [])

  useEffect(() => {
    if (userLocation && window.google && restaurants.length > 0) {
      const service = new google.maps.DistanceMatrixService()
      const destinations = restaurants.map((r) => r.area).filter((a): a is string => !!a)
      const MAX_DESTINATIONS_PER_REQUEST = 25 // API limit

      const processChunks = async () => {
        let allElements: google.maps.DistanceMatrixResponseElement[] = []
        const destinationAddresses: string[] = []

        for (let i = 0; i < destinations.length; i += MAX_DESTINATIONS_PER_REQUEST) {
          const chunk = destinations.slice(i, i + MAX_DESTINATIONS_PER_REQUEST)

          try {
            const response = await new Promise<google.maps.DistanceMatrixResponse | null>((resolve, reject) => {
              service.getDistanceMatrix(
                {
                  origins: [userLocation],
                  destinations: chunk,
                  travelMode: google.maps.TravelMode.WALKING,
                  unitSystem: google.maps.UnitSystem.METRIC,
                },
                (response, status) => {
                  if (status === "OK" && response) {
                    resolve(response)
                  } else {
                    console.error("Distance Matrix request failed for a chunk due to " + status)
                    resolve(null)
                  }
                },
              )
            })

            if (response && response.rows[0]) {
              allElements = [...allElements, ...response.rows[0].elements]
              destinationAddresses.push(...response.destinationAddresses)
            }
          } catch (error) {
            console.error("Error processing distance matrix chunk:", error)
          }
        }

        if (allElements.length > 0) {
          const combinedResponse: google.maps.DistanceMatrixResponse = {
            destinationAddresses: destinationAddresses,
            originAddresses: distanceData?.originAddresses || [], // Keep original origins
            rows: [
              {
                elements: allElements,
              },
            ],
          }
          setDistanceData(combinedResponse)
        }
      }

      processChunks()
    }
  }, [userLocation, restaurants])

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
      icon: Coins, // Updated from Clock to Coins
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
    { id: "hasOutlet", label: "充電可能", icon: Zap },
    { id: "hasTakeout", label: "テイクアウトあり", icon: ShoppingBag },
    { id: "hasWifi", label: "無料Wi-Fiあり", icon: Wifi },
  ]

  const filteredRestaurants = restaurants.filter((restaurant) => {
    // Genre filter
    if (selectedGenre && restaurant.genreMain !== selectedGenre) {
      return false
    }

    // Sub-genre filter
    if (selectedSubGenre && restaurant.genreSub !== selectedSubGenre) {
      return false
    }

    // Area filter
    if (selectedArea && restaurant.area !== selectedArea) {
      return false
    }

    // Lunch budget filter
    const [lunchMin, lunchMax] = selectedBudget.lunch
    if (lunchMin > 0 && restaurant.lunchMaxPrice && restaurant.lunchMaxPrice < lunchMin) {
      return false
    }
    if (lunchMax < 5000 && restaurant.lunchMinPrice && restaurant.lunchMinPrice > lunchMax) {
      return false
    }

    // Dinner budget filter
    const [dinnerMin, dinnerMax] = selectedBudget.dinner
    if (dinnerMin > 0 && restaurant.dinnerMaxPrice && restaurant.dinnerMaxPrice < dinnerMin) {
      return false
    }
    if (dinnerMax < 10000 && restaurant.dinnerMinPrice && restaurant.dinnerMinPrice > dinnerMax) {
      return false
    }

    // Conditions filter
    if (selectedConditions.length > 0) {
      if (
        !selectedConditions.every((cond) => {
          const restaurantKey = cond as keyof Restaurant
          return restaurant[restaurantKey] === true
        })
      ) {
        return false
      }
    }

    return true
  })

  const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
    // This is a placeholder for sorting.
    // You might need a more sophisticated way to handle distance sorting
    // as the distance matrix is async.
    return 0;
  })

  // ▼▼▼ ブックマークボタンの処理を修正 ▼▼▼
  const handleToggleBookmark = (e: React.MouseEvent, restaurantId: string) => {
    e.stopPropagation()
    e.preventDefault()
    if (status === "authenticated") {
      toggleBookmark(restaurantId)
    } else {
      router.push("/login")
    }
  }

  const handleGenreSelect = (genre: string) => {
    if (selectedGenre === genre) {
      setSelectedGenre(null)
      setSelectedSubGenre(null)
    } else {
      setSelectedGenre(genre)
      setSelectedSubGenre(null)
    }
    // setShowGenreDropdown(false)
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

  const handleBudgetChange = (value: [number, number]) => {
    setSelectedBudget((prev) => ({
      ...prev,
      [budgetType]: value,
    }))
  }

  const setBudgetQuickly = (max: number) => {
    setSelectedBudget((prev) => ({
      ...prev,
      [budgetType]: [prev[budgetType][0], max],
    }))
  }

  const handleMainGenreClick = () => {
    setSelectedGenre(null)
    setSelectedSubGenre(null)
  }

  const bookmarkedRestaurants = restaurants.filter((r) => bookmarkedIds.includes(r.id))

  const handleClearAll = () => {
    setSelectedGenre(null)
    setSelectedSubGenre(null)
    setSelectedArea(null)
    setSelectedBudget({
      lunch: [0, 1500],
      dinner: [0, 3000],
    })
    setSelectedConditions([])
    setShowSummaryDropdown(false)
  }

  const handleClearSearch = () => {
    setInputValue("")
    router.push("/")
  }

  const appliedCount = (() => {
    let count = 0
    if (selectedGenre) count += 1
    if (selectedSubGenre) count += 1
    if (selectedArea) count += 1
    // 予算が初期値（0~1500）以外の場合のみカウント
    if (selectedBudget.lunch[0] !== 0 || selectedBudget.lunch[1] !== 1500) count += 1
  if (selectedBudget.dinner[0] !== 0 || selectedBudget.dinner[1] !== 3000) count += 1
    count += selectedConditions.length
    return count
  })()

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
            <form method="GET" action="/" className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                name="q"
                placeholder="キーワード・料理名で検索"
                className="pl-10 pr-10 py-3 text-base border-2 border-gray-200 focus:border-[#8B0000] focus:ring-[#8B0000] bg-white"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              {inputValue && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="p-1 rounded-full text-gray-500 hover:bg-gray-200"
                    aria-label="検索をクリア"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              )}
            </form>
            <Link href="/bookmark">
              <Button
                variant="outline"
                size="sm"
                className="px-3 h-auto border-2 border-gray-200 hover:border-[#8B0000] py-2"
              >
                <Bookmark className="h-5 w-5 text-gray-600" />
              </Button>
            </Link>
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
                        {(selectedBudget.lunch[0] !== 0 || selectedBudget.lunch[1] !== 1500) && (
                          <div>
                            <span className="text-gray-500"><SunIcon className="h-4 w-4 inline-block mr-1" /> ランチ：</span>
                            <span>
                              {formatPriceRange(
                                selectedBudget.lunch[0],
                                selectedBudget.lunch[1] === 1500 ? null : selectedBudget.lunch[1]
                              )}
                            </span>
                          </div>
                        )}
                        {(selectedBudget.dinner[0] !== 0 || selectedBudget.dinner[1] !== 3000) && (
                          <div>
                            <span className="text-gray-500"><MoonIcon className="h-4 w-4 inline-block mr-1" /> ディナー：</span>
                            <span>
                              {formatPriceRange(
                                selectedBudget.dinner[0],
                                selectedBudget.dinner[1] === 3000 ? null : selectedBudget.dinner[1]
                              )}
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
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-72">
                      <div className="p-3">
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
                        <div className="space-y-4 pt-2">
                          <div className="text-center font-semibold text-lg text-gray-800">
                            {formatYen(selectedBudget[budgetType][0])} -{" "}
                            {selectedBudget[budgetType][1] === (budgetType === 'lunch' ? 5000 : 10000)
                              ? "上限なし"
                              : formatYen(selectedBudget[budgetType][1])}
                          </div>
                          <Slider
                            value={selectedBudget[budgetType]}
                            onValueChange={handleBudgetChange}
                            min={0}
                            max={budgetType === "lunch" ? 5000 : 10000}
                            step={budgetType === "lunch" ? 250 : 500}
                            className="w-full"
                          />
                          <div className="flex flex-wrap gap-2">
                            {(budgetType === "lunch"
                              ? [500, 750, 1000, 1250, 1500]
                              : [2000, 2500, 3000, 3500, 4000]
                            ).map((val) => (
                              <Button
                                key={val}
                                variant="outline"
                                size="sm"
                                className="text-xs h-6"
                                onClick={() => setBudgetQuickly(val)}
                              >
                                ~{formatYen(val)}
                              </Button>
                            ))}
                          </div>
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
            {sortedRestaurants.map((restaurant, index) => (
              <Link key={restaurant.id} href={`/restaurants/${restaurant.slug}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer leading-7 py-0 px-0">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-[7rem_1fr] gap-3">
                      {/* Image */}
                      <div className="flex-shrink-0 w-28 h-28 rounded-md overflow-hidden bg-gray-200">
                        <img
                          src={restaurant.imageUrl || "/placeholder.svg"}
                          alt={`${restaurant.name}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex flex-col gap-0 overflow-hidden pb-2">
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
                                isBookmarked(restaurant.id) ? "text-yellow-400 fill-current" : "text-gray-400"
                              }`}
                            />
                          </Button>
                        </div>

                        <div className="flex flex-col gap-0">
                            <div className="flex items-center gap-x-1 leading-tight">
                              <div className="flex items-center gap-1.5 text-gray-800 flex-shrink-0 text-xs">
                                <Star className="h-4 w-4 text-yellow-400 fill-current flex-none" />
                                <span>{restaurant.rating ?? "0.0"}</span>
                              </div>
                              <div className="flex items-center gap-1 text-gray-600 truncate text-[11px]">
                                <MapPin className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">
                                  {distanceData &&
                                  distanceData.rows[0].elements[index] &&
                                  distanceData.rows[0].elements[index].status === "OK"
                                    ? `${distanceData.rows[0].elements[index].distance.text}（徒歩${distanceData.rows[0].elements[index].duration.text}）`
                                    : ""}
                                </span>
                              </div>
                            </div>

                          {/* 3rd line: budgets (existing icons/values) */}
                          <div className="flex items-center gap-x-2 text-[11px] leading-tight">
                            <div className="flex items-center gap-1 text-gray-600">
                              <SunIcon className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">
                                {formatPriceRange(restaurant.lunchMinPrice ?? null, restaurant.lunchMaxPrice ?? null)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-gray-600">
                              <MoonIcon className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">
                                {formatPriceRange(restaurant.dinnerMinPrice ?? null, restaurant.dinnerMaxPrice ?? null)}
                              </span>
                            </div>
                          </div>
                          {/* 4th line: genre */}
                          <div className="text-gray-700 flex items-center gap-1 text-[11px] leading-tight">
                            <Utensils className="h-3 w-3 text-gray-600" />
                            <span className="truncate">{restaurant.genreMain}</span>
                          </div>

                          {/* Keywords */}
                          {restaurant.keywords && restaurant.keywords.length > 0 && (
                            <div className="flex flex-wrap gap-1 leading-tight pt-1 max-h-10 overflow-hidden">
                              {restaurant.keywords.slice(0, 4).map((keyword, index) => (
                                <Badge key={`${keyword}-${index}`} variant="outline" className="text-[10px] font-normal py-0 px-1.5 bg-gray-100 text-gray-600 border-gray-300">
                                  <TagIcon className="h-2.5 w-2.5 mr-0.5" />
                                  {keyword}
                                </Badge>
                              ))}
                            </div>
                          )}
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
