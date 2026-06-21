import { supabase } from "../lib/supabaseClient";

export interface SpecialistRecord {
  id: string;
  specialist_code: string;
  display_name: string;
  title_ar: string;
  title_en: string;
  gender: string;
  specializations: string[];
  session_formats: string[];
  session_duration_minutes: number;
  languages_spoken: string[];
  years_experience: number;
  avatar_initials: string;
  accepts_new_cases: boolean;
  is_active: boolean;
}

export interface AvailableSlotRecord {
  id: string;
  specialist_id: string;
  start_time: string;
  end_time: string;
  status: string;
  consultation_id: string | null;
}

   export class AvailabilityRepository {
    static async getAvailableSpecialists(): Promise<SpecialistRecord[]> {

    console.log(
  "SUPABASE URL",
  import.meta.env.VITE_SUPABASE_URL
); 

    const { data, error } = await supabase
      .from("specialists")
      .select("*")
      .eq("is_active", true)
      .eq("accepts_new_cases", true)
      .order("display_name");

    console.log("SPECIALISTS QUERY DATA", data);
    console.log("SPECIALISTS QUERY ERROR", error);
    
    if (error) {
      console.error("[AvailabilityRepository] specialists error", error);
      return [];
    }

    return (data ?? []) as SpecialistRecord[];
  }
  
  static async getAvailableSlots(
  specialistId: string
): Promise<AvailableSlotRecord[]> {

  console.log("QUERYING FOR", specialistId);

  const { data, error } = await supabase
    .from("available_slots")
    .select("*")
    .eq("specialist_id", specialistId)
    .eq("status", "AVAILABLE")
    .order("start_time", { ascending: true });

  console.log("RAW AVAILABLE SLOTS", data);
  console.log("RAW AVAILABLE SLOTS ERROR", error);

  if (error) {
    return [];
  }

  return (data ?? []) as AvailableSlotRecord[];
}  

}
