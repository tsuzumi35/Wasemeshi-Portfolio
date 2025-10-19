"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { GoogleMap, useJsApiLoader, Marker, OverlayView } from "@react-google-maps/api"
import { v4 as uuidv4 } from 'uuid';
import { Search, Dice5, MessageSquare } from "lucide-react";

// --- 型定義 ---
type Restaurant = {
  id: number;
  name: string;
  genre: string;
  description: string;
  lat: number;
  lng: number;
  budget: string;
  area: string;
  images: string[];
  lunch: { min: number, max: number };
  has_outlet: boolean;
  has_takeout: boolean;
  has_wifi: boolean;
};

type Comment = {
  id: string;
  restaurantId: string;
  userName: string;
  text: string;
  timestamp: string;
};

// --- データ定義 ---
const restaurants: readonly Restaurant[] = [
  { id: 1, name: "早稲田ラーメン横丁", genre: "ラーメン", lat: 35.7054, lng: 139.7182, budget: "〜1000円", area: "西早稲田", description: "家系ラーメンの有名店。", images: ["https://placehold.co/80x80/fff0f0/8B0000?text=Ramen"], lunch: { min: 800, max: 1200 }, has_outlet: false, has_takeout: true, has_wifi: false },
  { id: 2, name: "カフェ・ド・早稲田", genre: "カフェ", lat: 35.7093, lng: 139.7194, budget: "〜1000円", area: "早稲田", description: "落ち着いた雰囲気で勉強にも最適。", images: ["https://placehold.co/80x80/f0f5ff/1E40AF?text=Cafe"], lunch: { min: 900, max: 1500 }, has_outlet: true, has_takeout: false, has_wifi: true },
  { id: 3, name: "大隈食堂", genre: "定食", lat: 35.7098, lng: 139.7214, budget: "〜1000円", area: "早稲田", description: "早稲田大学構内にある食堂。", images: ["https://placehold.co/80x80/f0fff0/166534?text=Syokudo"], lunch: { min: 500, max: 1000 }, has_outlet: false, has_takeout: true, has_wifi: false },
  { id: 4, name: "ワセメシカレー", genre: "カレー", lat: 35.7123, lng: 139.7042, budget: "〜1000円", area: "高田馬場", description: "高田馬場の隠れた名店。", images: ["https://placehold.co/80x80/fffbeb/b45309?text=Curry"], lunch: { min: 700, max: 1300 }, has_outlet: false, has_takeout: true, has_wifi: false },
  { id: 5, name: "うどん処 早稲田", genre: "うどん", lat: 35.7077, lng: 139.7171, budget: "〜1000円", area: "早稲田", description: "コシのある手打ちうどんが自慢。", images: ["https://placehold.co/80x80/faf5ff/5b21b6?text=Udon"], lunch: { min: 600, max: 1100 }, has_outlet: false, has_takeout: false, has_wifi: false },
];

const genres = Array.from(new Set(restaurants.map(r => r.genre)));
const areas = Array.from(new Set(restaurants.map(r => r.area)));
const budgets = Array.from(new Set(restaurants.map(r => r.budget)));

// --- マップのスタイル設定 ---
const containerStyle = { width: "100%", height: "100%" };
const mapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  styles: [ { stylers: [ { saturation: -80 }, { lightness: 20 } ] } ],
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
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isGachaModalOpen, setGachaModalOpen] = useState(false);
  const [isChatModalOpen, setChatModalOpen] = useState(false);
  const [isCommentModalOpen, setCommentModalOpen] = useState(false);
  const [allComments, setAllComments] = useState<Comment[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [heading, setHeading] = useState<number | null>(null);
  
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [detailedFilters, setDetailedFilters] = useState({
    has_outlet: false,
    has_takeout: false,
    has_wifi: false,
  });
  const filterRef = useRef<HTMLDivElement>(null);

  const wasedaCenter = { lat: 35.7091, lng: 139.7209 }; // 大隈重信像の座標
  const [mapCenter, setMapCenter] = useState(wasedaCenter);
  const [zoom, setZoom] = useState(16);

  useEffect(() => {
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

  const handlePostComment = useCallback((comment: Omit<Comment, 'id' | 'userName' | 'timestamp'>) => {
    const dummyUserNames = ["わせだ太郎", "ひよし花子", "学生A", "グルメなBさん"];
    const newComment: Comment = {
      ...comment,
      id: uuidv4(),
      userName: dummyUserNames[Math.floor(Math.random() * dummyUserNames.length)],
      timestamp: new Date().toLocaleString('ja-JP'),
    };
    setAllComments(prev => {
      const updatedComments = [...prev, newComment];
      localStorage.setItem('wasemeshiComments', JSON.stringify(updatedComments));
      return updatedComments;
    });
  }, []);

  const handleBubbleClick = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setCommentModalOpen(true);
  };
  
  const handleFilterButtonClick = (filter: string) => {
    setActiveFilter(activeFilter === filter ? null : filter);
  };

  const handleDetailedFilterChange = (filter: keyof typeof detailedFilters) => {
    setDetailedFilters(prev => ({ ...prev, [filter]: !prev[filter] }));
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    (restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.genre.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (!selectedGenre || restaurant.genre === selectedGenre) &&
    (!selectedArea || restaurant.area === selectedArea) &&
    (!selectedBudget || restaurant.budget === selectedBudget) &&
    (!detailedFilters.has_outlet || restaurant.has_outlet) &&
    (!detailedFilters.has_takeout || restaurant.has_takeout) &&
    (!detailedFilters.has_wifi || restaurant.has_wifi)
  );

  useEffect(() => {
    if (filteredRestaurants.length === 1) {
      const restaurant = filteredRestaurants[0];
      setMapCenter({ lat: restaurant.lat, lng: restaurant.lng });
      setZoom(18);
    } else if (filteredRestaurants.length === 0 && searchTerm === "" && !selectedGenre && !selectedArea && !selectedBudget) {
      // フィルターがアクティブでない場合のみ中心を更新
      setMapCenter(userLocation || wasedaCenter);
      setZoom(16);
    }
  }, [filteredRestaurants, userLocation, searchTerm, selectedGenre, selectedArea, selectedBudget, wasedaCenter]);

  const restaurantsWithLatestComment = filteredRestaurants.map(restaurant => {
    const latestComment = allComments
      .filter(c => c.restaurantId === restaurant.id.toString())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    return { ...restaurant, latestComment };
  });
  
  const userMarkerIcon = {
    path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
    fillColor: '#4285F4',
    fillOpacity: 1,
    strokeColor: 'white',
    strokeWeight: 2,
    scale: 6,
    rotation: heading || 0,
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden font-sans">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-[90%] max-w-sm flex flex-col gap-2" ref={filterRef}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Search className="h-5 w-5 text-gray-400" /></div>
          <input type="text" placeholder="お店やジャンルを検索" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 text-base border-none bg-white rounded-full shadow-lg focus:ring-2 focus:ring-[#8B0000] focus:outline-none"/>
        </div>
        <div className="grid grid-cols-4 gap-2">
            <FilterButton text="ジャンル" onClick={() => handleFilterButtonClick('genre')} isActive={activeFilter === 'genre'} />
            <FilterButton text="予算" onClick={() => handleFilterButtonClick('budget')} isActive={activeFilter === 'budget'} />
            <FilterButton text="エリア" onClick={() => handleFilterButtonClick('area')} isActive={activeFilter === 'area'} />
            <FilterButton text="詳細条件" onClick={() => handleFilterButtonClick('details')} isActive={activeFilter === 'details'} />
        </div>
        
        {activeFilter && (
            <div className="bg-white rounded-xl shadow-lg p-4 mt-1 animate-fade-in">
                {activeFilter === 'genre' && (
                    <div className="flex flex-wrap gap-2">
                        {genres.map(g => <button key={g} onClick={() => { setSelectedGenre(g === selectedGenre ? null : g); setActiveFilter(null); }} className={`px-3 py-1 text-sm rounded-full ${selectedGenre === g ? 'bg-[#8B0000] text-white' : 'bg-gray-200 text-gray-700'}`}>{g}</button>)}
                    </div>
                )}
                {activeFilter === 'budget' && (
                    <div className="flex flex-wrap gap-2">
                        {budgets.map(b => <button key={b} onClick={() => { setSelectedBudget(b === selectedBudget ? null : b); setActiveFilter(null); }} className={`px-3 py-1 text-sm rounded-full ${selectedBudget === b ? 'bg-[#8B0000] text-white' : 'bg-gray-200 text-gray-700'}`}>{b}</button>)}
                    </div>
                )}
                {activeFilter === 'area' && (
                    <div className="flex flex-wrap gap-2">
                        {areas.map(a => <button key={a} onClick={() => { setSelectedArea(a === selectedArea ? null : a); setActiveFilter(null); }} className={`px-3 py-1 text-sm rounded-full ${selectedArea === a ? 'bg-[#8B0000] text-white' : 'bg-gray-200 text-gray-700'}`}>{a}</button>)}
                    </div>
                )}
                {activeFilter === 'details' && (
                    <div className="flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={detailedFilters.has_outlet} onChange={() => handleDetailedFilterChange('has_outlet')} className="form-checkbox h-4 w-4 text-[#8B0000] rounded focus:ring-[#8B0000]" />
                            <span className="text-sm text-gray-700">充電可能</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={detailedFilters.has_takeout} onChange={() => handleDetailedFilterChange('has_takeout')} className="form-checkbox h-4 w-4 text-[#8B0000] rounded focus:ring-[#8B0000]" />
                            <span className="text-sm text-gray-700">テイクアウトあり</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={detailedFilters.has_wifi} onChange={() => handleDetailedFilterChange('has_wifi')} className="form-checkbox h-4 w-4 text-[#8B0000] rounded focus:ring-[#8B0000]" />
                            <span className="text-sm text-gray-700">無料Wi-Fiあり</span>
                        </label>
                    </div>
                )}
            </div>
        )}
      </div>

      <div className="absolute bottom-20 right-4 z-10 flex flex-col gap-3">
        <FloatingButton icon={<Dice5 size={20} />} text="ガチャ" onClick={() => setGachaModalOpen(true)} />
        <FloatingButton icon={<MessageSquare size={20} />} text="AIチャット" onClick={() => setChatModalOpen(true)} />
      </div>

      <GoogleMap mapContainerStyle={containerStyle} center={mapCenter} zoom={zoom} options={mapOptions}>
        {userLocation && <Marker position={userLocation} icon={userMarkerIcon} />}
        {restaurantsWithLatestComment.map((r) => <OverlayView key={r.id} position={{ lat: r.lat, lng: r.lng }} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET} getPixelPositionOffset={(w, h) => ({ x: -(w / 2), y: -h })}><PoplandBubble restaurant={r} onClick={() => handleBubbleClick(r)} /></OverlayView>)}
      </GoogleMap>
      
      {isGachaModalOpen && <GachaModal onClose={() => setGachaModalOpen(false)} />}
      {isChatModalOpen && <ChatModal onClose={() => setChatModalOpen(false)} />}
      {isCommentModalOpen && selectedRestaurant && <CommentModal restaurant={selectedRestaurant} comments={allComments.filter(c => c.restaurantId === selectedRestaurant.id.toString())} onClose={() => setCommentModalOpen(false)} onPostComment={handlePostComment} />}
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

const PoplandBubble = ({ restaurant, onClick }: { restaurant: Restaurant & { latestComment?: Comment }; onClick: () => void; }) => {
  const userInitial = restaurant.latestComment ? restaurant.latestComment.userName.charAt(0) : restaurant.name.charAt(0);
  return (
    <div className="flex flex-col items-center cursor-pointer animate-fade-in group" onClick={onClick}>
      {restaurant.latestComment && <div className="relative bg-white rounded-lg shadow-md px-3 py-2 mb-2 max-w-[180px]"><p className="text-xs text-gray-800 font-semibold truncate">{restaurant.latestComment.text}</p><div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[8px] w-0 h-0 border-l-8 border-l-transparent border-t-8 border-t-white border-r-8 border-r-transparent filter drop-shadow-sm"></div></div>}
      <img src={`https://placehold.co/60x60/E9D5D5/8B0000?text=${userInitial}`} alt={restaurant.name} className="w-12 h-12 rounded-full border-2 border-white shadow-lg group-hover:scale-110 transition-transform" />
      <div className="mt-1 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded-md shadow-sm"><p className="text-xs font-bold text-[#8B0000] truncate">{restaurant.name}</p></div>
    </div>
  );
};

// --- モーダルコンポーネント ---
function CommentModal({ restaurant, comments, onClose, onPostComment }: {
  restaurant: Restaurant;
  comments: Comment[];
  onClose: () => void;
  onPostComment: (comment: { restaurantId: string; text: string; }) => void;
}) {
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [comments]);
  
  const handleSubmit = async () => {
    if (!commentText.trim()) return;
    setIsSubmitting(true);
    await new Promise(res => setTimeout(res, 300));
    onPostComment({ restaurantId: restaurant.id.toString(), text: commentText });
    setCommentText("");
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <section onClick={(e) => e.stopPropagation()} className="w-[90%] max-w-sm h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <header className="p-4 border-b">
            <div className="flex justify-between items-start"><h2 className="text-xl font-bold text-[#8B0000]">{restaurant.name}</h2><button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-700 -mt-1">&times;</button></div>
            <p className="text-sm text-gray-500 mt-1">{restaurant.description}</p>
            <div className="flex gap-2 mt-3 flex-wrap"><span className="bg-[#8B0000]/10 text-[#8B0000] text-xs font-semibold px-2.5 py-0.5 rounded-full">{restaurant.genre}</span><span className="bg-gray-200 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{restaurant.area}</span><span className="bg-gray-200 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{restaurant.budget}</span></div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">{[...comments].sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()).map(comment => <div key={comment.id} className="bg-gray-50 p-3 rounded-lg"><div className="flex justify-between items-center mb-1"><span className="font-semibold text-[#8B0000] text-sm">{comment.userName}</span><span className="text-xs text-gray-400">{comment.timestamp}</span></div><p className="text-gray-700 text-sm break-words">{comment.text}</p></div>)}<div ref={commentsEndRef} /></div>
        <div className="p-4 border-t bg-gray-50"><textarea className="w-full p-2 border rounded-md text-sm resize-none" rows={3} value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="コメントを入力..."></textarea><button onClick={handleSubmit} disabled={isSubmitting} className="mt-2 w-full bg-[#8B0000] text-white py-2 rounded-md font-semibold hover:bg-[#660000] transition disabled:opacity-50">{isSubmitting ? "投稿中..." : "投稿する"}</button></div>
      </section>
    </div>
  );
}

function GachaModal({ onClose }: { onClose: () => void }) {
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [rollingName, setRollingName] = useState<string | null>(null);

  const filteredRestaurants = restaurants.filter(r => (!selectedGenre || r.genre === selectedGenre) && (!selectedArea || r.area === selectedArea) && (!selectedBudget || r.budget === selectedBudget));

  const handleGacha = () => {
    if (filteredRestaurants.length === 0) { setResult("該当なし"); return; }
    setIsRolling(true); setResult(null); let count = 0; const maxCount = 30;
    const interval = setInterval(() => {
      const random = Math.floor(Math.random() * filteredRestaurants.length);
      setRollingName(filteredRestaurants[random]?.name || "該当なし"); count++;
      if (count >= maxCount) { clearInterval(interval); setTimeout(() => { const final = Math.floor(Math.random() * filteredRestaurants.length); setResult(filteredRestaurants[final]?.name || "該当なし"); setRollingName(null); setIsRolling(false); }, 500); }
    }, 80);
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <section className="w-[90%] max-w-sm bg-white rounded-2xl shadow-2xl p-6 flex flex-col items-center relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute text-2xl text-gray-400 top-3 right-4 hover:text-gray-700 z-10">&times;</button>
        <h1 className="text-2xl font-bold text-[#8B0000]">わせメシガチャ</h1>
        <p className="mb-6 text-gray-500 text-sm">今日のランチを決めよう！</p>
        <div className="grid grid-cols-3 gap-2 w-full mb-4">
          <select className="px-2 py-2 rounded-full border bg-gray-100 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-[#8B0000]/50" value={selectedGenre} onChange={e => setSelectedGenre(e.target.value)} disabled={isRolling}><option value="">ジャンル</option>{genres.map(g => <option key={g} value={g}>{g}</option>)}</select>
          <select className="px-2 py-2 rounded-full border bg-gray-100 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-[#8B0000]/50" value={selectedBudget} onChange={e => setSelectedBudget(e.target.value)} disabled={isRolling}><option value="">予算</option>{budgets.map(b => <option key={b} value={b}>{b}</option>)}</select>
          <select className="px-2 py-2 rounded-full border bg-gray-100 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-[#8B0000]/50" value={selectedArea} onChange={e => setSelectedArea(e.target.value)} disabled={isRolling}><option value="">エリア</option>{areas.map(a => <option key={a} value={a}>{a}</option>)}</select>
        </div>
        <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center text-[#8B0000] font-bold text-2xl mb-6 overflow-hidden relative shadow-inner">
           <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/50 to-transparent z-10"></div>
           <div className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-t from-white/50 to-transparent z-10"></div>
           {isRolling ? <span className="animate-gacha-roll">{rollingName}</span> : result ? <span className="animate-gacha-result text-2xl md:text-3xl">{result}</span> : <span className="text-gray-400 text-lg">お店を決めよう！</span>}
        </div>
        <button className="w-full h-16 flex items-center justify-center bg-gradient-to-b from-red-600 to-[#8B0000] text-white rounded-xl font-bold text-xl shadow-lg hover:brightness-110 active:scale-95 transition-all disabled:opacity-60 border-b-4 border-red-900 active:border-b-0" onClick={handleGacha} disabled={isRolling || (filteredRestaurants.length === 0 && !result)}>{isRolling ? "抽選中..." : (filteredRestaurants.length === 0 && !result ? "選択肢なし" : "ガチャを回す")}</button>
      </section>
    </div>
  );
}

function ChatModal({ onClose }: { onClose: () => void }) {
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<{ sender: "user" | "ai"; text: string }[]>([{ sender: "ai", text: "こんにちは！わせメシのことやおすすめのお店について何でも聞いてください。" }]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatLog]);

  const handleSend = async () => {
    if (!chatInput.trim() || isLoading) return;
    const userMessage = { sender: "user" as const, text: chatInput };
    setChatLog(prev => [...prev, userMessage]);
    setChatInput(""); setIsLoading(true);
    await new Promise(res => setTimeout(res, 700));
    const aiMessage = { sender: "ai" as const, text: `「${userMessage.text}」についてですね。調べてみます！` };
    setChatLog(prev => [...prev, aiMessage]);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <section className="w-[90%] max-w-sm h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <header className="p-3 border-b flex items-center justify-center relative"><h1 className="text-lg font-bold text-[#8B0000]">AIチャット</h1><button onClick={onClose} className="absolute text-2xl text-gray-400 top-1 right-3 hover:text-gray-700">&times;</button></header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">{chatLog.map((msg, idx) => <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[80%] px-3 py-2 rounded-2xl shadow-sm text-sm ${msg.sender === "user" ? "bg-[#8B0000] text-white" : "bg-gray-100 text-gray-800"}`}>{msg.text}</div></div>)}{isLoading && <div className="text-sm text-gray-500 animate-pulse">入力中...</div>}<div ref={chatEndRef} /></div>
        <div className="p-3 border-t bg-white flex items-center gap-2"><input className="flex-1 px-4 py-2 rounded-full border shadow-sm text-sm" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.nativeEvent.isComposing && handleSend()} placeholder="AIに質問してみよう" /><button className="bg-[#8B0000] text-white px-4 py-2 rounded-full font-semibold shadow transition hover:bg-[#7a0000] disabled:opacity-50" onClick={handleSend} disabled={!chatInput.trim() || isLoading}>送信</button></div>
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
    @keyframes gacha-roll {
      0% { transform: translateY(-20px) scale(0.8); opacity: 0; }
      25% { transform: translateY(0) scale(1); opacity: 1; }
      75% { transform: translateY(0) scale(1); opacity: 1; }
      100% { transform: translateY(20px) scale(0.8); opacity: 0; }
    }
    .animate-gacha-roll { 
        display: inline-block;
        animation: gacha-roll 0.08s ease-in-out infinite;
    }
    @keyframes gacha-result {
      0% { transform: scale(0.5) rotate(-15deg); opacity: 0; }
      60% { transform: scale(1.2) rotate(5deg); opacity: 1; }
      80% { transform: scale(0.95) rotate(-2deg); }
      100% { transform: scale(1) rotate(0deg); opacity: 1; }
    }
    .animate-gacha-result {
        display: inline-block;
        animation: gacha-result 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
  `}</style>
);

