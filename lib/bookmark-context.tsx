"use client"

import { createContext, useState, useEffect, useContext, ReactNode } from "react"

interface BookmarkContextType {
  bookmarkedIds: string[]
  toggleBookmark: (restaurantId: string) => void
  isBookmarked: (restaurantId: string) => boolean
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined)

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const storedBookmarks = localStorage.getItem("bookmarkedIds")
      if (storedBookmarks) {
        setBookmarkedIds(JSON.parse(storedBookmarks))
      }
    } catch (error) {
      console.error("Failed to parse bookmarks from localStorage", error)
    }
  }, [])

  const toggleBookmark = (restaurantId: string) => {
    setBookmarkedIds((prev) => {
      const newBookmarkedIds = prev.includes(restaurantId)
        ? prev.filter((id) => id !== restaurantId)
        : [...prev, restaurantId]
      
      localStorage.setItem("bookmarkedIds", JSON.stringify(newBookmarkedIds))
      
      return newBookmarkedIds
    })
  }

  const isBookmarked = (restaurantId: string) => {
    return bookmarkedIds.includes(restaurantId)
  }

  return (
    <BookmarkContext.Provider value={{ bookmarkedIds, toggleBookmark, isBookmarked }}>
      {children}
    </BookmarkContext.Provider>
  )
}

export function useBookmarks() {
  const context = useContext(BookmarkContext)
  if (context === undefined) {
    throw new Error("useBookmarks must be used within a BookmarkProvider")
  }
  return context
}
