import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export function useTrackView(eventId: string | undefined) {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (!user || !eventId) return;
      // Upsert: increment view_count if exists
      const { data: existing } = await supabase
        .from("viewed_events" as any)
        .select("id, view_count")
        .eq("user_id", user.id)
        .eq("event_id", eventId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from("viewed_events" as any)
          .update({
            view_count: (existing as any).view_count + 1,
            last_viewed_at: new Date().toISOString(),
          })
          .eq("id", (existing as any).id);
      } else {
        await supabase
          .from("viewed_events" as any)
          .insert({ user_id: user.id, event_id: eventId });
      }
    },
  });
}

export function useRecentlyViewed(limit = 8) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["recently-viewed", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("viewed_events" as any)
        .select("event_id, last_viewed_at")
        .eq("user_id", user.id)
        .order("last_viewed_at", { ascending: false })
        .limit(limit);

      if (!data || data.length === 0) return [];

      const eventIds = (data as any[]).map((d: any) => d.event_id);
      const { data: events } = await supabase
        .from("events")
        .select("*")
        .in("id", eventIds)
        .eq("status", "published");

      return events || [];
    },
    enabled: !!user,
  });
}

export function useWishlist() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("wishlists" as any)
        .select("event_id")
        .eq("user_id", user.id);
      return (data as any[] || []).map((d: any) => d.event_id as string);
    },
    enabled: !!user,
  });

  const toggleWishlist = useMutation({
    mutationFn: async (eventId: string) => {
      if (!user) throw new Error("Login required");
      const isWishlisted = wishlistQuery.data?.includes(eventId);
      if (isWishlisted) {
        await supabase
          .from("wishlists" as any)
          .delete()
          .eq("user_id", user.id)
          .eq("event_id", eventId);
      } else {
        await supabase
          .from("wishlists" as any)
          .insert({ user_id: user.id, event_id: eventId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist", user?.id] });
    },
  });

  return {
    wishlistIds: wishlistQuery.data || [],
    isLoading: wishlistQuery.isLoading,
    toggleWishlist,
    isWishlisted: (eventId: string) => wishlistQuery.data?.includes(eventId) || false,
  };
}

export function useRecommendedEvents(limit = 8) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["recommended-events", user?.id],
    queryFn: async () => {
      if (!user) {
        // For non-logged-in users, return popular events
        const { data } = await supabase
          .from("events")
          .select("*")
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(limit);
        return data || [];
      }

      // Get user's viewed categories and cities
      const { data: views } = await supabase
        .from("viewed_events" as any)
        .select("event_id, view_count")
        .eq("user_id", user.id)
        .order("view_count", { ascending: false })
        .limit(20);

      if (!views || views.length === 0) {
        const { data } = await supabase
          .from("events")
          .select("*")
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(limit);
        return data || [];
      }

      const viewedEventIds = (views as any[]).map((v: any) => v.event_id);

      // Get the categories and cities from viewed events
      const { data: viewedEvents } = await supabase
        .from("events")
        .select("category, city")
        .in("id", viewedEventIds);

      if (!viewedEvents || viewedEvents.length === 0) {
        const { data } = await supabase
          .from("events")
          .select("*")
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(limit);
        return data || [];
      }

      // Count category frequency
      const catCount: Record<string, number> = {};
      const cityCount: Record<string, number> = {};
      viewedEvents.forEach((e) => {
        catCount[e.category] = (catCount[e.category] || 0) + 1;
        cityCount[e.city] = (cityCount[e.city] || 0) + 1;
      });

      const topCategories = Object.entries(catCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([cat]) => cat) as Array<"musik" | "olahraga" | "seminar" | "festival" | "teater" | "konferensi" | "lainnya">;

      // Get recommended events matching preferred categories, excluding already viewed
      const { data: recommended } = await supabase
        .from("events")
        .select("*")
        .eq("status", "published")
        .in("category", topCategories)
        .not("id", "in", `(${viewedEventIds.join(",")})`)
        .order("event_date", { ascending: true })
        .limit(limit);

      return recommended || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}
