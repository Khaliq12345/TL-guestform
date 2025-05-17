
import { supabase } from '@/lib/supabaseClient';
import type { InitialFormData, CombinedTravelData, TravelerInfo } from '@/lib/form-schemas'; // Ensure CombinedTravelData is exported
import { initialFormSchema } from '@/lib/form-schemas'; // Import initialFormSchema
import { parseISO, formatISO, isValid } from 'date-fns';

/**
 * Saves the initial form data to Supabase.
 * @param formData The initial form data.
 * @returns A promise that resolves with the ID of the saved record or null if an error occurs.
 */
export async function saveInitialFormData(formData: InitialFormData): Promise<{ id: string } | null> {
  // Ensure dates are in ISO string format for Supabase
  const dataToSave = {
    first_name: formData.prenom,
    last_name: formData.nom,
    trip_reference: formData.referenceVoyage,
    expert_email: formData.emailExpert,
    number_of_travelers: formData.nombreVoyageurs,
    number_of_children: formData.nombreEnfants ?? 0,
    arrival_date: formData.dateArrivee ? formatISO(formData.dateArrivee, { representation: 'date' }) : null,
    departure_date: formData.dateDepart ? formatISO(formData.dateDepart, { representation: 'date' }) : null,
    fixed_departure: formData.depart_fixe,
    total_trip_price: formData.prix_total_voyage,
  };

  // Debug: Log the data being sent
  console.log("Saving initial data to Supabase:", dataToSave);

  const { data, error } = await supabase
    .from('initial_travel_data') // Renamed table
    .insert([dataToSave])
    .select('id') // Select only the id of the inserted row
    .single(); // Expect a single row back

  if (error) {
    console.error('Error saving initial form data to Supabase:', error);
    // Provide more specific error feedback if possible
     if (error.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation. Check if related data exists.");
     } else if (error.message.includes('violates check constraint')) {
         console.error("Check constraint violation. Data might not meet table rules.");
     } else if (error.message.includes('type')) {
         console.error("Data type mismatch. Check column types and data being sent.");
     } else if (error.message.includes('value too long')) {
         console.error("Value too long for a column. Check data length against column limits.");
     }
    return null;
  }

   console.log("Successfully saved initial data, ID:", data?.id);
  return data ? { id: data.id } : null;
}

/**
 * Fetches initial form data from Supabase by ID.
 * @param id The ID of the record to fetch.
 * @returns A promise that resolves with the initial form data or null if not found or an error occurs.
 */
export async function getInitialFormDataById(id: string): Promise<InitialFormData | null> {
  const { data: dbData, error } = await supabase
    .from('initial_travel_data') // Renamed table
    .select('first_name, last_name, trip_reference, expert_email, number_of_travelers, number_of_children, arrival_date, departure_date, fixed_departure, total_trip_price') // Renamed columns
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching initial form data from Supabase:', error);
    if (error.code === 'PGRST116') { // code for "No rows found"
        console.warn(`No record found for ID: ${id}`);
        return null; // Explicitly return null if no record found
    }
    // For other errors, still log and return null or rethrow
    return null;
  }

  if (!dbData) {
    console.warn(`No data returned for ID: ${id}, although no error was thrown.`);
    return null;
  }

  // Helper to safely parse dates from DB string format
  const parseDbDate = (dateString: string | null | undefined): Date | undefined => {
    if (!dateString) return undefined;
    try {
      const parsed = parseISO(dateString);
      return isValid(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  };

  const arrivalDate = parseDbDate(dbData.arrival_date); // Use renamed column
  const departureDate = parseDbDate(dbData.departure_date); // Use renamed column

  if (!arrivalDate || !departureDate) {
    console.error(`Invalid date format fetched from DB for ID ${id}. Arrivee: ${dbData.arrival_date}, Depart: ${dbData.departure_date}`);
  }

  // Prepare the data structure matching InitialFormData, mapping from new DB column names
  const formData: Partial<InitialFormData> = {
    prenom: dbData.first_name ?? '',
    nom: dbData.last_name ?? '',
    referenceVoyage: dbData.trip_reference ?? '',
    emailExpert: dbData.expert_email ?? '',
    nombreVoyageurs: typeof dbData.number_of_travelers === 'number' ? dbData.number_of_travelers : parseInt(String(dbData.number_of_travelers || '1'), 10),
    nombreEnfants: typeof dbData.number_of_children === 'number' ? dbData.number_of_children : parseInt(String(dbData.number_of_children || '0'), 10),
    dateArrivee: arrivalDate,
    dateDepart: departureDate,
    depart_fixe: typeof dbData.fixed_departure === 'boolean' ? dbData.fixed_departure : false,
    prix_total_voyage: typeof dbData.total_trip_price === 'number' ? dbData.total_trip_price : parseFloat(String(dbData.total_trip_price || '0')),
  };

   const validationResult = initialFormSchema.safeParse(formData);
   if (!validationResult.success) {
     console.error("Fetched data failed validation:", validationResult.error.flatten());
     return null;
   }

  return validationResult.data as InitialFormData;
}


// Helper to format date to ISO string or null
const formatIsoSafe = (date: Date | string | undefined | null): string | null => {
  if (!date) return null;
  let dateObj: Date;
   if (typeof date === 'string') {
       dateObj = parseISO(date);
   } else if (date instanceof Date) {
      dateObj = date;
   } else {
       return null;
   }

  if (!isValid(dateObj)) return null;
  return formatISO(dateObj);
};

// Helper to format date to date-only ISO string or null
const formatDateOnlyIsoSafe = (date: Date | string | undefined | null): string | null => {
    if (!date) return null;
     let dateObj: Date;
      if (typeof date === 'string') {
          dateObj = parseISO(date);
      } else if (date instanceof Date) {
         dateObj = date;
      } else {
          return null;
      }
    if (!isValid(dateObj)) return null;
    return formatISO(dateObj, { representation: 'date' }); // 'yyyy-MM-dd'
};


/**
 * Saves the detailed travel form data (trip and travelers) to Supabase.
 * @param formData The combined travel form data including travelers, emergency contact, etc.
 * @param initialDataId The ID of the corresponding record in initial_travel_data.
 * @returns A promise that resolves with the ID of the created trip record or null if an error occurs.
 */
export async function saveTravelFormData(formData: CombinedTravelData, initialDataId: string): Promise<{ voyageId: string } | null> { // Renamed voyageId to tripId in return if appropriate, but keeping as voyageId for now as it's internal to this function before return.
  console.log("Attempting to save detailed travel data for initialDataId:", initialDataId);
  // --- 1. Save the main 'trip' record ---
  const tripData = { // Renamed voyageData to tripData
    initial_data_id: initialDataId, // This FK column name in 'trip' table was not specified to change.
    emergency_first_name: formData.urgence.prenom,
    emergency_last_name: formData.urgence.nom,
    emergency_email: formData.urgence.email,
    emergency_phone_number: formData.urgence.telephone,
    terms_accepted: formData.conditions.cgvAcceptees,
    contract_accepted: formData.conditions.contratAccepte,
    iam_nom: formData.iamNom, // This column name in 'trip' table was not specified to change.
  };

  console.log("Trip data to insert:", tripData);

  const { data: tripResult, error: tripError } = await supabase // Renamed voyageResult to tripResult, voyageError to tripError
    .from('trip') // Renamed table
    .insert([tripData])
    .select('id')
    .single();

  if (tripError || !tripResult) {
    console.error('Error saving trip data to Supabase:', tripError);
     if (tripError?.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation on trip table. Check if initial_data_id exists.");
     }
    return null;
  }

  const tripId = tripResult.id; // Renamed voyageId to tripId
  console.log("Successfully saved trip data, ID:", tripId);

  // --- 2. Save each 'traveler' record ---
    const travelersData = formData.travelers.map((traveler: TravelerInfo) => ({ // Renamed voyageursData to travelersData
      trip_id: tripId, // Renamed voyage_id to trip_id
      first_name: traveler.prenom,
      last_name: traveler.nom,
      civility: traveler.civIdx,
      birth_date: formatDateOnlyIsoSafe(traveler.dateNaissance),
      is_child: traveler.estEnfant === 'child',
      email: traveler.email,
      phone_number: traveler.tel,
      address_line1: traveler.adresse.ligne1,
      address_line2: traveler.adresse.ligne2,
      postal_code: traveler.adresse.codePostal,
      city: traveler.adresse.ville,
      country: traveler.adresse.pays,
      passport_number: traveler.passeport.numero,
      passport_country: traveler.passeport.pays,
      passport_issued_date: formatDateOnlyIsoSafe(traveler.passeport.dateDelivrance),
      passport_expiration_date: formatDateOnlyIsoSafe(traveler.passeport.dateExpiration),
      passport_visa: traveler.passeport.visa,
      cancellation_insurance: traveler.assurance.shantiAnnulation,
      supplemental_insurance: traveler.assurance.shantiComplementaire,
      comprehensive_insurance: traveler.assurance.shantiMultirisque,
      insurance_declined: traveler.assurance.refused,
      other_insurance_company: traveler.assurance.autre?.compagnie ?? null,
      other_insurance_policy_number: traveler.assurance.autre?.contrat ?? null,
      other_insurance_phone_number: traveler.assurance.autre?.telephone ?? null,
      insurance_notes: traveler.assurance.remarques,
      gdpr_consent: traveler.assurance.gdprConsent,
    }));


  console.log("Travelers data to insert:", travelersData);


  const { data: travelersResult, error: travelersError } = await supabase // Renamed voyageursResult to travelersResult, voyageursError to travelersError
    .from('traveler') // Renamed table
    .insert(travelersData)
     .select();

  if (travelersError) {
    console.error('Error saving travelers data to Supabase:', travelersError);
     console.log(`Attempting to delete trip record ${tripId} due to traveler save error.`);
     await supabase.from('trip').delete().match({ id: tripId }); // Use new table name 'trip'
     console.log(`Trip record ${tripId} deletion attempt finished.`);
     if (travelersError?.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation on traveler table. Check if trip_id is correct.");
     } else if (travelersError?.message.includes('type')) {
         console.error("Data type mismatch for traveler. Check column types (especially dates).");
     }
    return null;
  }

  console.log(`Successfully saved ${travelersResult?.length ?? 0} travelers for trip ID: ${tripId}`);

  return { voyageId: tripId }; // Returning the ID of the main trip record. Keeping 'voyageId' key for consistency with current return type, but it refers to tripId.
}

