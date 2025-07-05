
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
  if (!supabase) {
    console.error("Supabase client not initialized. Cannot save initial data.");
    return null;
  }
  // Ensure dates are in ISO string format for Supabase
  const dataToSave = {
    first_name: formData.firstName,
    last_name: formData.lastName,
    trip_reference: formData.bookingReference,
    trip_title: formData.tripName,
    expert_email: formData.expertEmail,
    number_of_travelers: formData.numberOfTravelers,
    number_of_children: formData.numberOfChildren ?? 0,
    arrival_date: formData.arrivalDate ? formatISO(formData.arrivalDate, { representation: 'date' }) : null,
    departure_date: formData.departureDate ? formatISO(formData.departureDate, { representation: 'date' }) : null,
    fixed_departure: formData.fixedDeparture,
    total_trip_price: formData.totalTripPrice,
  };

  // Debug: Log the data being sent
  console.log("Saving initial data to Supabase:", dataToSave);

  const { data, error } = await supabase
    .from('initial_travel_data')
    .insert([dataToSave])
    .select('id')
    .single();

  if (error) {
    console.error('Error saving initial form data to Supabase:', error);
     if (error.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation. Check if related data exists.");
     } else if (error.message.includes('violates check constraint')) {
         console.error("Check constraint violation. Data might not meet table rules.");
     } else if (error.message.includes('type')) {
         console.error("Data type mismatch. Check column types and data being sent.");
     } else if (error.message.includes('value too long')) {
         console.error("Value too long for a column. Check data length against column limits.");
     } else {
         console.error("An unexpected error occurred:", error.message);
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
  if (!supabase) {
    console.error("Supabase client not initialized. Cannot fetch initial data.");
    return null;
  }
  const { data: dbData, error } = await supabase
    .from('initial_travel_data')
    .select('first_name, last_name, trip_reference, trip_title, expert_email, number_of_travelers, number_of_children, arrival_date, departure_date, fixed_departure, total_trip_price')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching initial form data from Supabase:', error);
    if (error.code === 'PGRST116') { 
        console.warn(`No record found for ID: ${id}`);
        return null;
    }
    return null;
  }

  if (!dbData) {
    console.warn(`No data returned for ID: ${id}, although no error was thrown.`);
    return null;
  }

  const parseDbDate = (dateString: string | null | undefined): Date | undefined => {
    if (!dateString) return undefined;
    try {
      const parsed = parseISO(dateString);
      return isValid(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  };

  const arrivalDate = parseDbDate(dbData.arrival_date);
  const departureDate = parseDbDate(dbData.departure_date);

  if (!arrivalDate || !departureDate) {
    // Log if dates are invalid but don't necessarily fail the whole process here,
    // as the schema validation below will catch it if dates are required.
    console.warn(`Invalid date format fetched or missing for ID ${id}. Arrival: ${dbData.arrival_date}, Departure: ${dbData.departure_date}`);
  }

  const formData: Partial<InitialFormData> = {
    firstName: dbData.first_name ?? '',
    lastName: dbData.last_name ?? '',
    bookingReference: dbData.trip_reference ?? '',
    tripName: dbData.trip_title ?? '',
    expertEmail: dbData.expert_email ?? '',
    numberOfTravelers: typeof dbData.number_of_travelers === 'number' ? dbData.number_of_travelers : parseInt(String(dbData.number_of_travelers || '1'), 10),
    numberOfChildren: typeof dbData.number_of_children === 'number' ? dbData.number_of_children : parseInt(String(dbData.number_of_children || '0'), 10),
    arrivalDate: arrivalDate,
    departureDate: departureDate,
    fixedDeparture: typeof dbData.fixed_departure === 'boolean' ? dbData.fixed_departure : false,
    totalTripPrice: typeof dbData.total_trip_price === 'number' ? dbData.total_trip_price : parseFloat(String(dbData.total_trip_price || '0')),
  };

   const validationResult = initialFormSchema.safeParse(formData);
   if (!validationResult.success) {
     console.error("Fetched data failed validation:", validationResult.error.flatten());
     // Return null or throw an error, depending on desired error handling strategy
     return null;
   }

  return validationResult.data as InitialFormData;
}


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
    return formatISO(dateObj, { representation: 'date' });
};

/**
 * Checks if a trip has already been submitted for a given initial_data_id.
 * @param initialDataId The ID from the initial_travel_data table.
 * @returns A promise that resolves to true if a trip is found, false otherwise.
 */
export async function isTripAlreadySubmitted(initialDataId: string): Promise<boolean> {
    if (!supabase) {
        console.error("Supabase client not initialized. Cannot check submission status.");
        return false; // Safest default
    }
    console.log(`Checking if trip is already submitted for initial_data_id: ${initialDataId}`);
    const { count, error } = await supabase
      .from('trips') // Renamed from 'trip' to 'trips'
      .select('id', { count: 'exact', head: true })
      .eq('initial_data_id', initialDataId);
  
    if (error) {
      console.error('Error checking if trip already submitted:', error);
      // In case of an error, it might be safer to assume it's not submitted
      // or throw the error to be handled by the caller.
      // For now, let's return false to allow proceeding, but log the error.
      return false;
    }
    console.log(`Found ${count} existing trips for initial_data_id: ${initialDataId}`);
    return (count ?? 0) > 0;
  }

/**
 * Saves the detailed travel form data (trip and travelers) to Supabase.
 * @param formData The combined travel form data including travelers, emergency contact, etc.
 * @param initialDataId The ID of the corresponding record in initial_travel_data.
 * @returns A promise that resolves with the ID of the created trip record or null if an error occurs.
 */
export async function saveTravelFormData(formData: CombinedTravelData, initialDataId: string): Promise<{ voyageId: string } | null> {
  if (!supabase) {
    console.error("Supabase client not initialized. Cannot save travel data.");
    return null;
  }
  console.log("Attempting to save detailed travel data for initialDataId:", initialDataId);
  const tripData = {
    initial_data_id: initialDataId,
    emergency_first_name: formData.urgence.prenom,
    emergency_last_name: formData.urgence.nom,
    emergency_email: formData.urgence.email,
    emergency_phone_number: formData.urgence.telephone,
    terms_accepted: formData.conditions.cgvAcceptees,
    contract_accepted: formData.conditions.contratAccepte,
    iam_nom: formData.iamNom,
  };

  console.log("Trip data to insert:", tripData);

  const { data: tripResult, error: tripError } = await supabase
    .from('trips') // Renamed from 'trip' to 'trips'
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

  const tripId = tripResult.id;
  console.log("Successfully saved trip data, ID:", tripId);

    const travelersData = formData.travelers.map((traveler: TravelerInfo) => ({
      trip_id: tripId,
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


  const { data: travelersResult, error: travelersError } = await supabase
    .from('travelers') // Renamed from 'traveler' to 'travelers'
    .insert(travelersData)
     .select();

  if (travelersError) {
    console.error('Error saving travelers data to Supabase:', travelersError);
     console.log(`Attempting to delete trip record ${tripId} due to traveler save error.`);
     await supabase.from('trips').delete().match({ id: tripId }); // Renamed from 'trip' to 'trips'
     console.log(`Trip record ${tripId} deletion attempt finished.`);
     if (travelersError?.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation on traveler table. Check if trip_id is correct.");
     } else if (travelersError?.message.includes('type')) {
         console.error("Data type mismatch for traveler. Check column types (especially dates).");
     }
    return null;
  }

  console.log(`Successfully saved ${travelersResult?.length ?? 0} travelers for trip ID: ${tripId}`);

  return { voyageId: tripId };
}
