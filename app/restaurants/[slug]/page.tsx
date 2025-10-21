import { ArrowLeft, MapPin, Star, Bookmark, Clock, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { notFound } from "next/navigation"
import { getRestaurants } from "@/lib/data"
import { Restaurant } from "@/lib/types"
import Link from "next/link"
import Image from "next/image"

async function getRestaurantBySlug(slug: string): Promise<Restaurant | null> {
  const restaurants = await getRestaurants();
  return restaurants.find(r => r.slug === slug) || null;
}



// Mock data for restaurant detail
const mockRestaurant = {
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
  openHours: "11:00-22:00",
  closedDay: "日曜日",
  paymentMethods: ["現金", "クレジットカード", "PayPay"],
  phone: "03-1234-5678",
  address: "東京都新宿区早稲田鶴巻町123",
  isBookmarked: false,
  images: {
    all: ["/ramen-shop-exterior.jpg", "/ramen-tonkotsu-bowl.jpg", "/ramen-shop-interior.jpg", "/ramen-miso-bowl.png"],
    food: ["/ramen-tonkotsu-bowl.jpg", "/ramen-miso-bowl.png"],
    drinks: [],
    interior: ["/ramen-shop-interior.jpg", "/ramen-shop-exterior.jpg"],
  },
  featuredMenus: [
    { name: "とんこつラーメン", price: 850, description: "濃厚なとんこつスープが自慢の一杯" },
    { name: "味噌ラーメン", price: 900, description: "北海道産味噌を使用した深い味わい" },
    { name: "チャーシュー麺", price: 1200, description: "厚切りチャーシューがたっぷり" },
  ],
}

export default async function RestaurantDetailPage({ params }: { params: { slug: string } }) {

  const restaurant = await getRestaurantBySlug(params.slug);
  if (!restaurant) {
    return notFound();
  }
  // Ensure featuredMenus is always an array in this component to avoid runtime errors
  const featuredMenus = restaurant.featuredMenus ?? [];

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
          <h1 className="text-lg font-semibold text-gray-900 truncate px-4">店舗詳細</h1>
          <Button variant="ghost" size="sm" className="p-2">
            <Bookmark
              className={`h-5 w-5 ${mockRestaurant.isBookmarked ? "fill-[#8B0000] text-[#8B0000]" : "text-gray-400"}`}
            />
          </Button>
        </div>
      </header>

      <div className="max-w-md mx-auto">
        {/* Hero Image */}
        <div className="relative h-48 bg-gray-100">
          <Image
            src={mockRestaurant.images.all[0] || "/placeholder.svg"}
            alt={mockRestaurant.name}
            fill
            className="object-cover"
          />
        </div>

        {/* Basic Info */}
        <div className="px-4 bg-white py-4">
          <div className="flex items-start justify-between mb-2">
            <h1 className="text-xl font-bold text-gray-900 pr-2">{restaurant.name}</h1>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {restaurant.genreMain}
            </Badge>
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 mr-1" />
              {mockRestaurant.distance}m • 徒歩{mockRestaurant.walkTime}分
            </div>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
              <span className="text-sm font-medium text-gray-700">{mockRestaurant.rating}</span>
              <span className="text-sm text-gray-500 ml-1">({mockRestaurant.reviewCount}件)</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Bookmark className="h-4 w-4 mr-1" />
              {mockRestaurant.bookmarkCount}人が保存
            </div>
          </div>

          {/* Operating Hours and Payment Methods */}
          <div className="grid grid-cols-1 gap-3 mb-4">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-gray-500 mr-3" />
              <div>
                <span className="text-sm font-medium">営業時間: </span>
                <span className="text-sm text-gray-600">{restaurant.businessHours}</span>
                <span className="text-sm text-red-600 ml-2">定休日: {restaurant.holiday}</span>
              </div>
            </div>

            <div className="flex items-center">
              <CreditCard className="h-4 w-4 text-gray-500 mr-3" />
              <div>
                <span className="text-sm font-medium">決済方法: </span>
                <span className="text-sm text-gray-600">{restaurant.paymentMethods}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">ランチ:</span>
              <span className="ml-2 font-medium">¥{restaurant.lunchMinPrice}-{restaurant.lunchMaxPrice}</span>
            </div>
            <div>
              <span className="text-gray-500">ディナー:</span>
              <span className="ml-2 font-medium">¥{restaurant.dinnerMinPrice}-{restaurant.dinnerMaxPrice}</span>
            </div>
          </div>
        </div>

        {/* Featured Menu */}
        <Card className="mx-4 mb-4 py-0">
          <CardContent className="p-4 leading-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">注目のメニュー</h3>
            <div className="space-y-3">
              {featuredMenus.length > 0 ? (
                featuredMenus.map((menu, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{menu.name}</div>
                      <div className="text-sm text-gray-600 mt-1">{menu.description}</div>
                    </div>
                    <div className="text-lg font-semibold text-[#8B0000] ml-4">¥{menu.price}</div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-500">注目メニューはまだありません</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Photo Tabs */}
        <Card className="mx-4 mb-6 leading-7 py-0">
          <CardContent className="p-4">
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all" className="text-xs">
                  すべて
                </TabsTrigger>
                <TabsTrigger value="food" className="text-xs">
                  料理
                </TabsTrigger>
                <TabsTrigger value="drinks" className="text-xs">
                  ドリンク
                </TabsTrigger>
                <TabsTrigger value="interior" className="text-xs">
                  内観/外観
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                <div className="grid grid-cols-2 gap-2">
                  {mockRestaurant.images.all.map((image, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`${mockRestaurant.name} 写真 ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="food" className="mt-4">
                <div className="grid grid-cols-2 gap-2">
                  {mockRestaurant.images.food.map((image, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`${mockRestaurant.name} 料理 ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="drinks" className="mt-4">
                <div className="text-center py-8 text-gray-500">ドリンクの写真はまだありません</div>
              </TabsContent>

              <TabsContent value="interior" className="mt-4">
                <div className="grid grid-cols-2 gap-2">
                  {mockRestaurant.images.interior.map((image, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`${mockRestaurant.name} 内観/外観 ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Padding */}
      <div className="h-16"></div>
    </div>
  )
}
