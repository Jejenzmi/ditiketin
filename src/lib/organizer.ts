import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Event } from "./events";

export function useOrganizerEvents(userId: string) {
  return useQuery({
    queryKey: ["organizer-events", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("organizer_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Event[];
    },
    enabled: !!userId,
  });
}

export function useOrganizerOrders(userId: string) {
  return useQuery({
    queryKey: ["organizer-orders", userId],
    queryFn: async () => {
      // Get organizer's event IDs first
      const { data: events } = await supabase
        .from("events")
        .select("id")
        .eq("organizer_id", userId);

      if (!events || events.length === 0) return [];

      const eventIds = events.map((e) => e.id);
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .in("event_id", eventIds)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase.from("events").delete().eq("id", eventId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizer-events"] });
    },
  });
}
