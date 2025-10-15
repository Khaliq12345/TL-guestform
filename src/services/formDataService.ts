"use server";

import { supabase } from "@/lib/supabaseClient";
import type { InitialFormData } from "@/lib/form-schemas";
import { generateInitialFormSchema } from "@/lib/form-schemas";
import { getDictionary } from "@/lib/get-dictionary";
import { parseISO, isValid } from "date-fns";

/**
 * Fetches initial form data from Supabase by ID. This is a server-only function.
 * @param id The ID of the record to fetch.
 * @returns A promise that resolves with the initial form data or null if not found or an error occurs.
 */
export async function getInitialFormDataById(
  id: string
): Promise<InitialFormData | null> {
  if (!supabase) {
    console.error(
      "Supabase client not initialized. Cannot fetch initial data."
    );
    return null;
  }
  const { data: dbData, error } = await supabase
    .from("initial_travel_data")
    .select(
      "first_name, last_name, trip_reference, trip_title, expert_email, number_of_travelers, number_of_children, arrival_date, departure_date, fixed_departure, total_trip_price"
    )
    .eq("id", id)
    .single();

  console.log(dbData, "supabase");
  if (error) {
    console.error("Error fetching initial form data from Supabase:", error);
    if (error.code === "PGRST116") {
      console.warn(`No record found for ID: ${id}`);
      return null;
    }
    return null;
  }

  if (!dbData) {
    console.warn(
      `No data returned for ID: ${id}, although no error was thrown.`
    );
    return null;
  }

  const parseDbDate = (
    dateString: string | null | undefined
  ): Date | undefined => {
    if (!dateString) return undefined;
    try {
      // If the date is in format "YYYY-MM-DD"
      const [year, month, day] = dateString.split("-").map(Number);
      return new Date(year, month - 1, day); // new Date(year, monthIndex, day) → LOCAL date, no TZ shift
    } catch {
      return undefined;
    }
  };

  const arrivalDate = parseDbDate(dbData.arrival_date);
  const departureDate = parseDbDate(dbData.departure_date);

  console.log(arrivalDate, "arrivalDate parseDbDate");
  console.log(arrivalDate, "departureDate parseDbDate");
  if (!arrivalDate || !departureDate) {
    console.warn(
      `Invalid date format fetched or missing for ID ${id}. Arrival: ${dbData.arrival_date}, Departure: ${dbData.departure_date}`
    );
  }

  const formData: Partial<InitialFormData> = {
    firstName: dbData.first_name ?? "",
    lastName: dbData.last_name ?? "",
    bookingReference: dbData.trip_reference ?? "",
    tripName: dbData.trip_title ?? "",
    expertEmail: dbData.expert_email ?? "",
    numberOfTravelers:
      typeof dbData.number_of_travelers === "number"
        ? dbData.number_of_travelers
        : parseInt(String(dbData.number_of_travelers || "1"), 10),
    numberOfChildren:
      typeof dbData.number_of_children === "number"
        ? dbData.number_of_children
        : parseInt(String(dbData.number_of_children || "0"), 10),
    arrivalDate: arrivalDate,
    departureDate: departureDate,
    fixedDeparture:
      typeof dbData.fixed_departure === "boolean"
        ? dbData.fixed_departure
        : false,
    totalTripPrice:
      typeof dbData.total_trip_price === "number"
        ? dbData.total_trip_price
        : parseFloat(String(dbData.total_trip_price || "0")),
  };
  console.log(formData, formData, "supabase");

  const dictionary = await getDictionary("fr"); // Using default lang for server-side validation
  const initialFormSchema = generateInitialFormSchema(dictionary.validation);
  const validationResult = initialFormSchema.safeParse(formData);

  if (!validationResult.success) {
    console.error(
      "Fetched data failed validation:",
      validationResult.error.flatten()
    );
    return null;
  }

  console.log(validationResult.data, "validationResult.data");
  return validationResult.data as InitialFormData;
}
