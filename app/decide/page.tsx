"use client"

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { GoogleMap, useJsApiLoader, Marker, OverlayView } from "@react-google-maps/api"
import { v4 as uuidv4 } from 'uuid';
import { Search, Dice5, MessageSquare } from "lucide-react";
import { getRestaurants } from "../../lib/data";
import type { Restaurant as RestaurantType, Comment as CommentType } from "../../lib/types";
import {
  Zap,
  ShoppingBag,
  Wifi,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { BookmarkIcon } from "@/components/icons/BookmarkIcon";
import { TagIcon } from "@/components/icons/TagIcon";
import { SunIcon } from "@/components/icons/SunIcon";
import { MoonIcon } from "@/components/icons/MoonIcon";
import { Utensils, MapPin, Coins } from "lucide-react";
import { SlidersHorizontal } from "lucide-react";

// --- モックデータ（マップ表示用） ---
const mockRestaurantsForMap: RestaurantType[] = [
  {
    id: 'mock-1',
    name: 'キッチンオトボケ',
    lat: 35.7098,
    lng: 139.718,
    genreMain: '定食',
    area: '早稲田',
    priceRangeLunchStr: '〜1000円',
    lunchMinPrice: 500,
    lunchMaxPrice: 1000,
    businessHours: '11:00-21:00',
    holiday: '日曜日',
    paymentMethods: ['現金'],
    hasOutlet: true,
    hasTakeout: true,
    hasWifi: false,
    slug: 'otoboke',
    imageUrl: '/placeholder.jpg',
    priceRangeNightStr: '〜2000円',
    dinnerMinPrice: 1000,
    dinnerMaxPrice: 2000,
    featuredMenus: [],
    genreSub: '洋食',
  },
  {
    id: 'mock-2',
    name: '武道家',
    lat: 35.7077,
    lng: 139.7195,
    genreMain: 'ラーメン',
    area: '早稲田',
    priceRangeLunchStr: '〜1000円',
    lunchMinPrice: 800,
    lunchMaxPrice: 1200,
    businessHours: '11:00-23:00',
    holiday: '無休',
    paymentMethods: ['現金'],
    hasOutlet: false,
    hasTakeout: false,
    hasWifi: false,
    slug: 'budoka',
    imageUrl: '/placeholder.jpg',
    priceRangeNightStr: '〜1500円',
    dinnerMinPrice: 800,
    dinnerMaxPrice: 1500,
    featuredMenus: [],
    genreSub: '家系',
  },
  {
    id: 'mock-3',
    name: 'まほうのすぷーん',
    lat: 35.711,
    lng: 139.722,
    genreMain: 'カレー',
    area: '西早稲田',
    priceRangeLunchStr: '〜1500円',
    lunchMinPrice: 1000,
    lunchMaxPrice: 1500,
    businessHours: '11:30-20:00',
    holiday: '月曜日',
    paymentMethods: ['現金', 'カード'],
    hasOutlet: true,
    hasTakeout: true,
    hasWifi: true,
    slug: 'maho-spoon',
    imageUrl: '/placeholder.jpg',
    priceRangeNightStr: '〜2000円',
    dinnerMinPrice: 1000,
    dinnerMaxPrice: 2000,
    featuredMenus: [],
    genreSub: '欧風カレー',
  },
].map(restaurant => ({
  ...restaurant,
  priceRangeLunchStr: restaurant.lunchMinPrice === 0 ? '-' : restaurant.priceRangeLunchStr,
  priceRangeNightStr: restaurant.dinnerMinPrice === 0 ? '-' : restaurant.priceRangeNightStr,
}));

// --- マップのスタイル設定 ---
const containerStyle = { width: "100%", height: "100%" };
const mapOptions = {
  disableDefaultUI: true,
  zoomControl: false, // true から false に変更してボタンを非表示に
  gestureHandling: "greedy", // この行を追加して1本指操作を有効に
  styles: [
    { stylers: [{ saturation: -80 }, { lightness: 20 }] },
    { featureType: "poi.business", stylers: [{ visibility: "off" }] },
    { featureType: "poi.attraction", stylers: [{ visibility: "off" }] },
    { featureType: "poi.government", stylers: [{ visibility: "off" }] },
    { featureType: "poi.medical", stylers: [{ visibility: "off" }] },
    { featureType: "poi.park", stylers: [{ visibility: "off" }] },
    { featureType: "poi.place_of_worship", stylers: [{ visibility: "off" }] },
    { featureType: "poi.sports_complex", stylers: [{ visibility: "off" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ visibility: "off" }] },
    { featureType: "road", elementType: "labels.text.stroke", stylers: [{ visibility: "off" }] },
  ],
  restriction: {
    latLngBounds: {
      north: 35.7188,
      south: 35.7008,
      east: 139.7325,
      west: 139.7103,
    },
    strictBounds: true,
  },
  minZoom: 15,
};

// --- メインのページコンポーネント ---
function MapContent() {
  const [restaurantsForGacha, setRestaurantsForGacha] = useState<RestaurantType[]>([]);
  const [restaurantsForMap] = useState<RestaurantType[]>(mockRestaurantsForMap);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantType | null>(null);
  const [isGachaModalOpen, setGachaModalOpen] = useState(false);
  const [isChatModalOpen, setChatModalOpen] = useState(false);
  const [isCommentModalOpen, setCommentModalOpen] = useState(false);
  const [allComments, setAllComments] = useState<CommentType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [heading, setHeading] = useState<number | null>(null);
  
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<{
    lunch: [number, number];
    dinner: [number, number];
  }>({
    lunch: [0, 1500],
    dinner: [0, 3000],
  });
  const [budgetType, setBudgetType] = useState<'lunch' | 'dinner'>('lunch');
  const [detailedFilters, setDetailedFilters] = useState<{
    hasOutlet: boolean;
    hasTakeout: boolean;
    hasWifi: boolean;
  }>({
    hasOutlet: false,
    hasTakeout: false,
    hasWifi: false,
  });
  const filterRef = useRef<HTMLDivElement>(null);

  const wasedaCenter = { lat: 35.7091, lng: 139.7209 };
  const [mapCenter, setMapCenter] = useState(wasedaCenter);
  const [zoom, setZoom] = useState(16);

  useEffect(() => {
    const fetchDataForGacha = async () => {
      const data = await getRestaurants();
      setRestaurantsForGacha(data);
    };
    fetchDataForGacha();

    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLocation(wasedaCenter)
    );
    const savedComments = localStorage.getItem('wasemeshiComments');
    if (savedComments) setAllComments(JSON.parse(savedComments));

    const handleOrientation = (event: DeviceOrientationEvent) => {
        const alpha = (event as any).webkitCompassHeading || event.alpha;
        if (alpha !== null) setHeading(alpha);
    };
    if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', handleOrientation);
    }
    
    const handleClickOutside = (event: MouseEvent) => {
        if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
            setActiveFilter(null);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
        if (window.DeviceOrientationEvent) {
            window.removeEventListener('deviceorientation', handleOrientation);
        }
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handlePostComment = useCallback((comment: Omit<CommentType, 'id' | 'createdAt' | 'userName' | 'content' | 'userId'>) => {
    const dummyUserNames = ["わせだ太郎", "ひよし花子", "学生A", "グルメなBさん"];
    const newComment: CommentType = {
      ...comment,
      id: uuidv4(),
      userId: `user-${Math.random().toString(36).substring(2, 9)}`,
      userName: dummyUserNames[Math.floor(Math.random() * dummyUserNames.length)],
      createdAt: new Date(),
      content: `座席: ${comment.seatStatus}, 行列: ${comment.queueStatus}`,
    };
    setAllComments(prev => {
      const updatedComments = [...prev, newComment];
      localStorage.setItem('wasemeshiComments', JSON.stringify(updatedComments));
      return updatedComments;
    });
  }, []);

  const handleBubbleClick = (restaurant: RestaurantType) => {
    setSelectedRestaurant(restaurant);
    setCommentModalOpen(true);
  };
  
  const handleFilterButtonClick = (filter: string) => {
    setActiveFilter(activeFilter === filter ? null : filter);
  };

  const handleDetailedFilterChange = (filter: keyof typeof detailedFilters) => {
    setDetailedFilters((prev) => ({ ...prev, [filter]: !prev[filter] }));
  };

  const handleBudgetChange = (value: [number, number]) => {
    setSelectedBudget((prev) => ({
      ...prev,
      [budgetType]: value,
    }));
  };

  const filteredRestaurants = useMemo(() => {
    return restaurantsForMap.filter((restaurant) => {
      const [minBudget, maxBudget] = selectedBudget[budgetType];

      // Check if the restaurant's budget matches the selected range
      if (budgetType === 'lunch') {
        return (
          restaurant.lunchMinPrice != null &&
          restaurant.lunchMaxPrice != null &&
          restaurant.lunchMinPrice >= minBudget &&
          restaurant.lunchMaxPrice <= maxBudget
        );
      } else if (budgetType === 'dinner') {
        return (
          restaurant.dinnerMinPrice != null &&
          restaurant.dinnerMaxPrice != null &&
          restaurant.dinnerMinPrice >= minBudget &&
          restaurant.dinnerMaxPrice <= maxBudget
        );
      }

      return true; // Default to true if no budget type is selected
    });
  }, [restaurantsForMap, selectedBudget, budgetType]);

  const genres = useMemo(() => Array.from(new Set(restaurantsForMap.map(r => r.genreMain).filter((g): g is string => !!g))), [restaurantsForMap]);
  const areas = useMemo(() => Array.from(new Set(restaurantsForMap.map(r => r.area).filter((a): a is string => !!a))), [restaurantsForMap]);
  const budgets = useMemo(() => Array.from(new Set(restaurantsForMap.map(r => r.priceRangeLunchStr).filter((b): b is string => !!b))), [restaurantsForMap]);

  const restaurantsWithLatestComment = filteredRestaurants.map(restaurant => {
    const latestComment = allComments
      .filter(c => c.restaurantId === restaurant.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    return {
      ...restaurant,
      latestComment,
      lat: restaurant.lat, // Ensure lat exists
      lng: restaurant.lng, // Ensure lng exists
    };
  });
  
  const userMarkerIcon = {
    path: (typeof window !== 'undefined' && window.google) ? window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW : '',
    fillColor: '#4285F4',
    fillOpacity: 1,
    strokeColor: 'white',
    strokeWeight: 2,
    scale: 6,
    rotation: heading || 0,
  };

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
  ];

  const areaOptions = ["早稲田・戸山"];

  const specialConditions = [
    { id: "hasOutlet", label: "充電可能", icon: Zap },
    { id: "hasTakeout", label: "テイクアウトあり", icon: ShoppingBag },
    { id: "hasWifi", label: "無料Wi-Fiあり", icon: Wifi },
  ];

  const appliedCount = (() => {
    let count = 0;
    if (selectedGenre) count += 1;
    if (selectedArea) count += 1;
    if (selectedBudget.lunch[0] !== 0 || selectedBudget.lunch[1] !== 1500) count += 1;
    if (selectedBudget.dinner[0] !== 0 || selectedBudget.dinner[1] !== 3000) count += 1;
    count += Object.values(detailedFilters).filter(Boolean).length;
    return count;
  })();

  // Add dropdowns and sliders for genre, budget, area, and detailed conditions
  return (
    <div className="relative w-screen h-screen overflow-hidden font-sans">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-[90%] max-w-sm flex flex-col gap-2" ref={filterRef}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="キーワード・料理名で検索"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-2 text-sm border-none bg-white rounded-full shadow-lg focus:ring-2 focus:ring-[#8B0000] focus:outline-none" // Further reduced vertical padding and font size
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setActiveFilter("summary")}
                className="flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-md text-[#8B0000] hover:text-[#660000] relative" // Further adjusted size to match search bar
              >
                <SlidersHorizontal className="h-4 w-4" />
                {appliedCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center rounded-full bg-[#8B0000] text-white text-[9px] leading-none h-4 min-w-4">
                    {appliedCount}
                  </span>
                )}
              </button>
              {activeFilter === "summary" && (
                <div className="absolute right-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                  <div className="p-2 space-y-2 max-h-80 overflow-auto text-sm">
                    <div className="font-medium text-gray-800">選択中の条件</div>
                    <div className="space-y-1 text-gray-700">
                      {selectedGenre && (
                        <div>
                          <span className="text-gray-500">ジャンル：</span>
                          <span>{selectedGenre}</span>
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
                            {selectedBudget.lunch[0]}円 - {selectedBudget.lunch[1]}円
                          </span>
                        </div>
                      )}
                      {(selectedBudget.dinner[0] !== 0 || selectedBudget.dinner[1] !== 3000) && (
                        <div>
                          <span className="text-gray-500"><MoonIcon className="h-4 w-4 inline-block mr-1" /> ディナー：</span>
                          <span>
                            {selectedBudget.dinner[0]}円 - {selectedBudget.dinner[1]}円
                          </span>
                        </div>
                      )}
                      {Object.entries(detailedFilters).filter(([, value]) => value).map(([key]) => (
                        <div key={key}>
                          <span className="text-gray-500">条件：</span>
                          <span>{specialConditions.find((c) => c.id === key)?.label}</span>
                        </div>
                      ))}
                      {appliedCount === 0 && <div className="text-gray-400">未選択</div>}
                    </div>
                    <div className="pt-2 border-t flex items-center justify-between">
                      <button
                        onClick={() => {
                          setSelectedGenre(null);
                          setSelectedArea(null);
                          setSelectedBudget({ lunch: [0, 1500], dinner: [0, 3000] });
                          setDetailedFilters({ hasOutlet: false, hasTakeout: false, hasWifi: false });
                          setActiveFilter(null);
                        }}
                        className="text-xs text-gray-700 hover:underline"
                      >
                        全てクリア
                      </button>
                      <button
                        onClick={() => setActiveFilter(null)}
                        className="text-xs text-[#8B0000] hover:underline"
                      >
                        閉じる
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() => console.log("Bookmark clicked")}
              className="flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-md text-[#8B0000] hover:text-[#660000]" // Further adjusted size to match search bar
            >
              <BookmarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <button
            onClick={() => handleFilterButtonClick("genre")}
            className={`flex flex-col items-center justify-center px-4 py-2 rounded-full shadow-md transition-all ${
              activeFilter === "genre" ? "bg-[#8B0000] text-white" : "bg-white text-[#8B0000]"
            }`}
          >
            <span className="text-[#8B0000]">
      <Utensils className="h-4 w-4" />
    </span>
            <span className="text-[10px] font-medium whitespace-nowrap">ジャンル</span>
          </button>
          <button
            onClick={() => handleFilterButtonClick("budget")}
            className={`flex flex-col items-center justify-center px-4 py-2 rounded-full shadow-md transition-all ${
              activeFilter === "budget" ? "bg-[#8B0000] text-white" : "bg-white text-[#8B0000]"
            }`}
          >
            <span className="text-[#8B0000]">
      <Coins className="h-4 w-4" />
    </span>
            <span className="text-[10px] font-medium whitespace-nowrap">予算</span>
          </button>
          <button
            onClick={() => handleFilterButtonClick("area")}
            className={`flex flex-col items-center justify-center px-4 py-2 rounded-full shadow-md transition-all ${
              activeFilter === "area" ? "bg-[#8B0000] text-white" : "bg-white text-[#8B0000]"
            }`}
          >
            <span className="text-[#8B0000]">
      <MapPin className="h-4 w-4" />
    </span>
            <span className="text-[10px] font-medium whitespace-nowrap">エリア</span>
          </button>
          <button
            onClick={() => handleFilterButtonClick("details")}
            className={`flex flex-col items-center justify-center px-4 py-2 rounded-full shadow-md transition-all ${
              activeFilter === "details" ? "bg-[#8B0000] text-white" : "bg-white text-[#8B0000]"
            }`}
          >
            <span className="text-[#8B0000]">
      <SlidersHorizontal className="h-4 w-4" />
    </span>
            <span className="text-[10px] font-medium whitespace-nowrap">詳細条件</span>
          </button>
        </div>

        {activeFilter && (
          <div className="bg-white rounded-xl shadow-lg p-4 mt-1 animate-fade-in">
            {activeFilter === "genre" && (
              <div className="flex flex-wrap gap-2">
                {genreOptions.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => {
                      setSelectedGenre(genre === selectedGenre ? null : genre);
                      setActiveFilter(null);
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      selectedGenre === genre
                        ? "bg-[#8B0000] text-white"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            )}
            {activeFilter === "budget" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setBudgetType("lunch")}
                    className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                      budgetType === "lunch" ? "bg-[#8B0000] text-white" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    ランチ
                  </button>
                  <button
                    onClick={() => setBudgetType("dinner")}
                    className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                      budgetType === "dinner" ? "bg-[#8B0000] text-white" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    ディナー
                  </button>
                </div>
                <div className="text-center font-bold text-lg">
                  {selectedBudget[budgetType][0]}円 - {selectedBudget[budgetType][1]}円
                </div>
                <Slider
                  value={selectedBudget[budgetType]}
                  onValueChange={handleBudgetChange}
                  min={0}
                  max={budgetType === "lunch" ? 5000 : 10000}
                  step={budgetType === "lunch" ? 250 : 500}
                  className="w-full"
                />
                <div className="flex flex-wrap gap-2 justify-center">
                  {[500, 750, 1000, 1250, 1500].map((value) => (
                    <button
                      key={value}
                      onClick={() => handleBudgetChange([0, value])}
                      className={`px-3 py-1 text-sm rounded-full ${
                        selectedBudget[budgetType][1] === value
                          ? "bg-[#8B0000] text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      ~{value}円
                    </button>
                  ))}
                </div>
              </div>
            )}
            {activeFilter === "area" && (
              <div className="flex flex-wrap gap-2">
                {areaOptions.map((area) => (
                  <button
                    key={area}
                    onClick={() => {
                      setSelectedArea(area === selectedArea ? null : area);
                      setActiveFilter(null);
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      selectedArea === area
                        ? "bg-[#8B0000] text-white"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            )}
            {activeFilter === "details" && (
              <div className="flex flex-col gap-2">
                {specialConditions.map((condition) => (
                  <label key={condition.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={detailedFilters[condition.id as keyof typeof detailedFilters]}
                      onChange={() => handleDetailedFilterChange(condition.id as keyof typeof detailedFilters)}
                      className="form-checkbox h-4 w-4 text-[#8B0000] rounded focus:ring-[#8B0000]"
                    />
                    <span className="text-sm text-gray-700">{condition.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-20 right-4 z-10 flex flex-col gap-3">
        <FloatingButton icon={<Dice5 size={20} />} text="ガチャ" onClick={() => setGachaModalOpen(true)} />
        <FloatingButton icon={<MessageSquare size={20} />} text="AIチャット" onClick={() => setChatModalOpen(true)} />
      </div>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={zoom}
        options={mapOptions}
      >
        {userLocation && <Marker position={userLocation} icon={userMarkerIcon} />}
        {restaurantsWithLatestComment
          .filter((r) => r.lat != null && r.lng != null)
          .map((r) => (
            <OverlayView
              key={r.id}
              position={{ lat: r.lat!, lng: r.lng! }}
              mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
              getPixelPositionOffset={(w, h) => ({ x: -(w / 2), y: -h })}
            >
              <PoplandBubble restaurant={r} onClick={() => handleBubbleClick(r)} />
            </OverlayView>
          ))}
      </GoogleMap>
      
      {isGachaModalOpen && <GachaModal onClose={() => setGachaModalOpen(false)} restaurants={restaurantsForGacha} />}
      {isChatModalOpen && <ChatModal onClose={() => setChatModalOpen(false)} />}
      {isCommentModalOpen && selectedRestaurant && <CommentModal restaurant={selectedRestaurant} comments={allComments.filter(c => c.restaurantId === selectedRestaurant.id)} onClose={() => setCommentModalOpen(false)} onPostComment={handlePostComment} />}
      <GlobalStyles />
    </div>
  )
}

export default function MapPage() {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    language: "ja"
  });

  if (!isLoaded) return <LoadingScreen />;

  return <MapContent />;
}

// --- UIコンポーネント ---
const FilterButton = ({ text, onClick, isActive }: { text: string; onClick: () => void; isActive: boolean; }) => (
    <button onClick={onClick} className={`h-10 rounded-full shadow-md flex items-center justify-center px-4 transition-all font-semibold text-sm transform hover:-translate-y-0.5 ${isActive ? 'bg-[#8B0000] text-white' : 'bg-white text-[#8B0000]'}`}>
      <span>{text}</span>
    </button>
);

const FloatingButton = ({ text, icon, onClick }: { text: string; icon: React.ReactNode; onClick: () => void; }) => (
  <button onClick={onClick} className="h-12 bg-white rounded-full shadow-lg flex items-center justify-center px-4 hover:bg-gray-100 active:scale-95 transition-all text-[#8B0000] font-bold text-sm transform hover:-translate-y-1 gap-2">
    {icon}<span>{text}</span>
  </button>
);

const LoadingScreen = () => (
  <div className="flex items-center justify-center h-screen bg-gradient-to-br from-[#f8eaea] to-[#f0f4ff]">
    <div className="flex flex-col items-center"><div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div><p className="text-[#8B0000] text-lg font-semibold">地図を読み込んでいます...</p></div>
  </div>
);

const seatStatusMap: { [key in NonNullable<CommentType['seatStatus']>]: string } = { available: '空席あり', few: '残りわずか', full: '満席' };
const queueStatusMap: { [key in NonNullable<CommentType['queueStatus']>]: string } = { none: 'なし', short: '1-5人', medium: '6-10人', long: '11人以上' };

const PoplandBubble = ({ restaurant, onClick }: { restaurant: RestaurantType & { latestComment?: CommentType }; onClick: () => void; }) => {
  const userInitial = restaurant.latestComment ? restaurant.latestComment.userName.charAt(0) : restaurant.name.charAt(0);

  return (
    <div className="flex flex-col items-center cursor-pointer animate-fade-in group" onClick={onClick}>
      {restaurant.latestComment && (
        <div className="relative bg-white rounded-lg shadow-md px-3 py-2 mb-2 max-w-[180px]">
          {restaurant.latestComment.seatStatus && restaurant.latestComment.queueStatus ? (
            <>
              <p className="text-xs text-gray-800 font-semibold truncate">
                座席: {seatStatusMap[restaurant.latestComment.seatStatus]}
              </p>
              <p className="text-xs text-gray-800 font-semibold truncate">
                行列: {queueStatusMap[restaurant.latestComment.queueStatus]}
              </p>
            </>
          ) : (
            <p className="text-xs text-gray-800 font-semibold truncate">最新情報なし</p>
          )}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[8px] w-0 h-0 border-l-8 border-l-transparent border-t-8 border-t-white border-r-8 border-r-transparent filter drop-shadow-sm"></div>
        </div>
      )}
      <img src={restaurant.imageUrl || `https://placehold.co/60x60/E9D5D5/8B0000?text=${userInitial}`} alt={restaurant.name} className="w-12 h-12 rounded-full border-2 border-white shadow-lg group-hover:scale-110 transition-transform" />
      <div className="mt-1 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded-md shadow-sm"><p className="text-xs font-bold text-[#8B0000] truncate">{restaurant.name}</p></div>
    </div>
  );
};

// --- モーダルコンポーネント ---
function CommentModal({ restaurant, comments, onClose, onPostComment }: {
  restaurant: RestaurantType;
  comments: CommentType[];
  onClose: () => void;
  onPostComment: (comment: Omit<CommentType, 'id' | 'createdAt' | 'userName' | 'content' | 'userId'>) => void;
}) {
  const [seatStatus, setSeatStatus] = useState<CommentType['seatStatus']>('available');
  const [queueStatus, setQueueStatus] = useState<CommentType['queueStatus']>('none');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [comments]);
  
  const handleSubmit = async () => {
    if (!seatStatus || !queueStatus) return;
    setIsSubmitting(true);
    await new Promise(res => setTimeout(res, 300));
    onPostComment({ restaurantId: restaurant.id, seatStatus, queueStatus });
    setIsSubmitting(false);
    onClose();
  };

  const StatusButton = ({ text, onClick, isActive }: { text: string, onClick: () => void, isActive: boolean }) => (
    <button onClick={onClick} className={`w-full text-center px-2 py-2 text-sm rounded-lg border-2 transition-colors font-medium ${isActive ? 'bg-[#8B0000] text-white border-[#8B0000]' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}`}>
      {text}
    </button>
  );

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <section onClick={(e) => e.stopPropagation()} className="w-[90%] max-w-sm h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <header className="p-4 border-b">
            <div className="flex justify-between items-start"><h2 className="text-xl font-bold text-[#8B0000]">{restaurant.name}</h2><button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-700 -mt-1">&times;</button></div>
            <p className="text-sm text-gray-500 mt-1">{restaurant.businessHours}</p>
            <div className="flex gap-2 mt-3 flex-wrap"><span className="bg-[#8B0000]/10 text-[#8B0000] text-xs font-semibold px-2.5 py-0.5 rounded-full">{restaurant.genreMain}</span><span className="bg-gray-200 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{restaurant.area}</span><span className="bg-gray-200 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{restaurant.priceRangeLunchStr}</span></div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {[...comments]
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
            .map(comment => (
              <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-[#8B0000] text-sm">{comment.userName}</span>
                  <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleString('ja-JP')}</span>
                </div>
                <p className="text-gray-700 text-sm break-words">
                  {comment.seatStatus && comment.queueStatus
                    ? `座席: ${seatStatusMap[comment.seatStatus]}, 行列: ${queueStatusMap[comment.queueStatus]}`
                    : '混雑状況の投稿はありません'
                  }
                </p>
              </div>
            ))}
          <div ref={commentsEndRef} />
        </div>
        <div className="p-4 border-t bg-gray-50 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-2">座席の状況</h3>
            <div className="grid grid-cols-3 gap-2">
              <StatusButton text={seatStatusMap.available} onClick={() => setSeatStatus('available')} isActive={seatStatus === 'available'} />
              <StatusButton text={seatStatusMap.few} onClick={() => setSeatStatus('few')} isActive={seatStatus === 'few'} />
              <StatusButton text={seatStatusMap.full} onClick={() => setSeatStatus('full')} isActive={seatStatus === 'full'} />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-2">行列の状況</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <StatusButton text={queueStatusMap.none} onClick={() => setQueueStatus('none')} isActive={queueStatus === 'none'} />
              <StatusButton text={queueStatusMap.short} onClick={() => setQueueStatus('short')} isActive={queueStatus === 'short'} />
              <StatusButton text={queueStatusMap.medium} onClick={() => setQueueStatus('medium')} isActive={queueStatus === 'medium'} />
              <StatusButton text={queueStatusMap.long} onClick={() => setQueueStatus('long')} isActive={queueStatus === 'long'} />
            </div>
          </div>
          <button onClick={handleSubmit} disabled={isSubmitting || !seatStatus || !queueStatus} className="w-full bg-[#8B0000] text-white py-2.5 rounded-md font-semibold hover:bg-[#660000] transition disabled:opacity-50 disabled:cursor-not-allowed">混雑状況を投稿</button>
        </div>
      </section>
    </div>
  );
}

function GachaModal({ onClose, restaurants }: { onClose: () => void; restaurants: RestaurantType[] }) {
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [rollingName, setRollingName] = useState<string | null>(null);

  const genres = useMemo(() => Array.from(new Set(restaurants.map(r => r.genreMain).filter(Boolean))) as string[], [restaurants]);
  const areas = useMemo(() => Array.from(new Set(restaurants.map(r => r.area).filter(Boolean))) as string[], [restaurants]);

  const filteredRestaurants = useMemo(() => {
    const min = minBudget ? parseInt(minBudget, 10) : 0;
    const max = maxBudget ? parseInt(maxBudget, 10) : Infinity;
    return restaurants.filter(r => 
      (!selectedGenre || r.genreMain === selectedGenre) && 
      (!selectedArea || r.area === selectedArea) &&
      ((r.lunchMaxPrice ?? Infinity) >= min && (r.lunchMinPrice ?? 0) <= max)
    );
  }, [restaurants, selectedGenre, selectedArea, minBudget, maxBudget]);

  const handleGacha = () => {
    if (filteredRestaurants.length === 0) {
      setResult("該当するお店がありませんでした…");
      return;
    }
    setIsRolling(true);
    setResult(null);
    let count = 0;
    const maxCount = 25 + Math.floor(Math.random() * 10);

    const interval = setInterval(() => {
      if (filteredRestaurants.length > 0) {
        const randomRestaurant = filteredRestaurants[Math.floor(Math.random() * filteredRestaurants.length)];
        setRollingName(randomRestaurant.name);
      }
      count++;
      if (count >= maxCount) {
        clearInterval(interval);
        if (filteredRestaurants.length > 0) {
          const finalRestaurant = filteredRestaurants[Math.floor(Math.random() * filteredRestaurants.length)];
          setResult(finalRestaurant.name);
        }
        setRollingName(null);
        setIsRolling(false);
      }
    }, 100);
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <section className="w-[90%] max-w-sm bg-white rounded-2xl shadow-2xl p-6 flex flex-col items-center relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute text-2xl text-gray-400 top-3 right-4 hover:text-gray-700 z-10">&times;</button>
        <h2 className="text-2xl font-bold text-[#8B0000] mb-2">わせメシガチャ</h2>
        <p className="text-sm text-gray-500 text-center mb-4">あなたの好みに合わせたお店をガチャで見つけよう！</p>
        
        <div className="w-full space-y-3 mb-4">
          <GachaSelect value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)} options={genres} placeholder="ジャンル（すべて）" />
          <GachaSelect value={selectedArea} onChange={(e) => setSelectedArea(e.target.value)} options={areas} placeholder="エリア（すべて）" />
          <div className="flex items-center gap-2">
            <input type="number" placeholder="予算(下限)" value={minBudget} onChange={(e) => setMinBudget(e.target.value)} className="w-full px-3 py-2 text-base text-gray-700 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent" />
            <span className="text-gray-500">〜</span>
            <input type="number" placeholder="予算(上限)" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} className="w-full px-3 py-2 text-base text-gray-700 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent" />
          </div>
        </div>

        <div className="w-full h-24 bg-gray-100 rounded-lg mb-6 flex items-center justify-center text-center p-2">
          {isRolling ? <p className="text-2xl font-bold text-gray-700 animate-fade-in">{rollingName}</p> : result ? <p className="text-2xl font-extrabold text-[#8B0000] animate-jump-in">{result}</p> : <p className="text-gray-400">今日のワセメシは？</p>}
        </div>

        <button onClick={handleGacha} disabled={isRolling || restaurants.length === 0} className="w-full bg-[#8B0000] text-white py-3 rounded-md font-semibold text-lg hover:bg-[#660000] transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-wait">
          {restaurants.length === 0 ? 'お店を読み込み中...' : 'ガチャを回す！'}
        </button>
      </section>
    </div>
  );
}

function ChatModal({ onClose }: { onClose: () => void; }) {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <section className="w-[90%] max-w-sm bg-white rounded-2xl shadow-2xl p-6 flex flex-col items-center relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute text-2xl text-gray-400 top-3 right-4 hover:text-gray-700 z-10">&times;</button>
        <h2 className="text-2xl font-bold text-[#8B0000] mb-2">AIチャット</h2>
        <p className="text-sm text-gray-500 text-center">
          AIチャット機能は現在準備中です。
          <br />
          もうしばらくお待ちください。
        </p>
      </section>
    </div>
  );
}

const GlobalStyles = () => (
  <style jsx global>{`
    .loader { border-top-color: #8B0000; animation: spinner 1.2s linear infinite; }
    @keyframes spinner { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1, transform: scale(1); } }
    .animate-jump-in { animation: gacha-result 0.5s cubic-bezier(0.34, 1.56, 0.64, 1); }
    @keyframes gacha-result {
      0% { transform: scale(0.5) rotate(-15deg); opacity: 0; }
      60% { transform: scale(1.2) rotate(5deg); opacity: 1; }
      80% { transform: scale(0.95) rotate(-2deg); }
      100% { transform: scale(1) rotate(0deg); opacity: 1; }
    }
  `}</style>
);

const GachaSelect = ({ value, onChange, options, placeholder }: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  placeholder?: string;
}) => (
  <div className="relative">
    <select value={value} onChange={onChange} className="block appearance-none w-full px-3 py-2 text-base text-gray-700 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent">
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select>
    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
      <svg className="w-5 h-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
);

