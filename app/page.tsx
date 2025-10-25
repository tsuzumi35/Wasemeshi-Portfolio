import { getRestaurants } from "@/lib/data"
import RestaurantList from "@/components/restaurant-list"

export default async function HomePage({
  searchParams,
}: {
  searchParams?: {
    q?: string
  }
}) {
  const searchQuery = searchParams?.q || ""
  const restaurants = await getRestaurants(searchQuery)

  return <RestaurantList initialRestaurants={restaurants} searchQuery={searchQuery} />
}