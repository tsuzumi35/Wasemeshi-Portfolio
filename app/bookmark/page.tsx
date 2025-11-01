"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, Bookmark, Utensils, MapPin, Star } from "lucide-react"
import { getRestaurants } from "@/lib/data"
import { Restaurant } from "@/lib/types"
import { useBookmarks } from "@/lib/bookmark-context"
import { formatPriceRange } from "@/lib/utils"
import { SunIcon } from "@/components/icons/SunIcon"
import { MoonIcon } from "@/components/icons/MoonIcon"
// ▼▼▼ 認証機能のためにインポート ▼▼▼
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

// --- ローディング中のスケルトン画面 ---
function BookmarkPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-16 animate-pulse">
      <header className="bg-[#F5F5F7] border-b border-border px-4 py-3 sticky top-0 z-10">
        <div className="max-w-md mx-auto flex items-center">
          <div className="h-8 w-8 bg-gray-200 rounded-md mr-2 -ml-2"></div>
          <div className="h-6 w-40 bg-gray-200 rounded-md mx-auto"></div>
        </div>
      </header>
      <div className="px-4 py-4">
        <div className="max-w-md mx-auto space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-4">
              <div className="grid grid-cols-[7rem_1fr] gap-3">
                <div className="w-28 h-28 bg-gray-200 rounded-md"></div>
                <div className="space-y-3 py-2">
                  <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                  <div className="h-3 w-full bg-gray-200 rounded"></div>
                  <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
                  <div className="h-3 w-1/3 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


export default function BookmarkPage() {
  const router = useRouter()
  // ▼▼▼【最重要】ここでログイン必須の設定を行います ▼▼▼
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      // 未認証の場合、カスタムログインページへリダイレクト
      router.push('/login');
    },
  })

  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const { bookmarkedIds, toggleBookmark, isBookmarked } = useBookmarks()
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [distanceData, setDistanceData] = useState<google.maps.DistanceMatrixResponse | null>(null)

  useEffect(() => {
    const fetchRestaurants = async () => {
      const fetchedRestaurants = await getRestaurants()
      setRestaurants(fetchedRestaurants)
    }
    fetchRestaurants()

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
        },
      )
    }
  }, [])

  const bookmarkedRestaurants = restaurants.filter((r) => isBookmarked(r.id))

  useEffect(() => {
    if (userLocation && window.google && bookmarkedRestaurants.length > 0) {
      const service = new google.maps.DistanceMatrixService()
      const destinations = bookmarkedRestaurants.map((r) => r.area).filter((a): a is string => !!a)

      service.getDistanceMatrix(
        {
          origins: [userLocation],
          destinations: destinations,
          travelMode: google.maps.TravelMode.WALKING,
          unitSystem: google.maps.UnitSystem.METRIC,
        },
        (response, status) => {
          if (status === "OK" && response) {
            setDistanceData(response)
          } else {
            console.error("Distance Matrix request failed due to " + status)
          }
        },
      )
    }
  }, [userLocation, bookmarkedRestaurants])

  const handleToggleBookmark = (e: React.MouseEvent, restaurantId: string) => {
    e.stopPropagation()
    e.preventDefault()
    toggleBookmark(restaurantId)
  }

  // ▼▼▼ ログイン状態を確認中は、ローディング画面を表示します ▼▼▼
  if (status === "loading") {
    return <BookmarkPageSkeleton />
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-16">
      <header className="bg-[#F5F5F7] border-b border-border px-4 py-3 sticky top-0 z-10">
        <div className="max-w-md mx-auto flex items-center">
          <Link href="/" passHref>
            <Button variant="ghost" size="sm" className="mr-2 -ml-2">
              <ChevronLeft className="h-6 w-6" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-center flex-1 mr-8">ブックマーク一覧</h1>
        </div>
      </header>
      <div className="px-4 py-4">
        <div className="max-w-md mx-auto">
          {bookmarkedRestaurants.length > 0 ? (
            <div className="space-y-4">
              {bookmarkedRestaurants.map((restaurant, index) => (
                <Link key={restaurant.id} href={`/restaurants/${restaurant.slug}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer leading-7 py-0 px-0">
                    <CardContent className="p-4">
                      <div className="grid grid-cols-[7rem_1fr] gap-3">
                        <div className="flex-shrink-0 w-28 h-28 rounded-md overflow-hidden bg-gray-200">
                          <img
                            src={restaurant.imageUrl || "/placeholder.svg"}
                            alt={`${restaurant.name}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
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
                                  isBookmarked(restaurant.id) ? "text-yellow-400 fill-current" : "text-gray-400"
                                }`}
                              />
                            </Button>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-baseline gap-x-1 leading-tight">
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
                            <div className="flex items-center gap-x-2 text-[11px]">
                              <div className="flex items-center gap-1 text-gray-600">
                                <SunIcon className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">
                                  {formatPriceRange(restaurant.lunchMinPrice, restaurant.lunchMaxPrice)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-gray-600">
                                <MoonIcon className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">
                                  {formatPriceRange(restaurant.dinnerMinPrice, restaurant.dinnerMaxPrice)}
                                </span>
                              </div>
                            </div>
                            <div className="text-gray-700 flex items-center gap-1 text-[11px]">
                              <Utensils className="h-3 w-3 text-gray-600" />
                              <span className="truncate">{restaurant.genreMain}</span>
                            </div>
                          </div>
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
