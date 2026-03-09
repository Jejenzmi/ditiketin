import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Event = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  category: string;
  image_url: string | null;
  venue_name: string;
  venue_address: string | null;
  city: string;
  event_date: string;
  event_end_date: string | null;
  organizer_name: string;
  status: string;
  is_featured: boolean;
  min_price: number;
  max_price: number;
  created_at: string;
};

export type TicketCategory = {
  id: string;
  event_id: string;
  name: string;
  description: string | null;
  price: number;
  quota: number;
  sold: number;
  sort_order: number;
};

export function useEvents(category?: string) {
  return useQuery({
    queryKey: ["events", category],
    queryFn: async () => {
      let query = supabase.from("events").select("*").order("event_date", { ascending: true });
      if (category && category !== "semua") {
        query = query.eq("category", category as any);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as Event[];
    },
  });
}

export function useFeaturedEvents() {
  return useQuery({
    queryKey: ["events", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("is_featured", true)
        .order("event_date", { ascending: true });
      if (error) throw error;
      return data as Event[];
    },
  });
}

export function useEvent(slug: string) {
  return useQuery({
    queryKey: ["event", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data as Event;
    },
    enabled: !!slug,
  });
}

export function useTicketCategories(eventId: string) {
  return useQuery({
    queryKey: ["ticket-categories", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_categories")
        .select("*")
        .eq("event_id", eventId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as TicketCategory[];
    },
    enabled: !!eventId,
  });
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const categoryLabels: Record<string, string> = {
  musik: "Musik",
  olahraga: "Olahraga",
  seminar: "Seminar",
  festival: "Festival",
  teater: "Teater",
  konferensi: "Konferensi",
  lainnya: "Lainnya",
};
