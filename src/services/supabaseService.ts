
import { supabase } from '@/lib/supabaseClient';
import type { InitialFormData, CombinedTravelData, TravelerInfo, TravelFormValues } from '@/lib/form-schemas';
import { parseISO, formatISO, isValid } from 'date-fns';

/**
 * Saves the initial form data to Supabase. This function is client-safe.
 * @param formData The initial form data.
 * @returns A promise that resolves with the ID of the saved record or null if an error occurs.
 */
export async function saveInitialFormData(formData: InitialFormData): Promise<{ id: string } | null> {
  if (!supabase) {
    console.error("Supabase client not initialized. Cannot save initial data.");
    return null;
  }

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

type TripStatus = 'inProgress' | 'completed';

/**
 * Checks if a trip has already been submitted for a given initial_data_id. This is client-safe.
 * @param initialDataId The ID from the initial_travel_data table.
 * @returns A promise that resolves to true if a trip is found, false otherwise.
 */
export async function getTripByInitialId(initialDataId: string): Promise<{ status: TripStatus; formData: Partial<TravelFormValues> } | null> {
    if (!supabase) {
        console.error("Supabase client not initialized. Cannot check submission status.");
        return null;
    }
    
    console.log(`Checking for existing trip with initial_data_id: ${initialDataId}`);
    
    const { data: tripData, error: tripError } = await supabase
      .from('trips')
      .select('id, status, emergency_first_name, emergency_last_name, emergency_email, emergency_phone_number, terms_accepted, contract_accepted, iam_nom')
      .eq('initial_data_id', initialDataId)
      .maybeSingle();

    if (tripError) {
      console.error('Error fetching trip data:', tripError);
      return null;
    }

    if (!tripData) {
      console.log(`No trip found for initial_data_id: ${initialDataId}`);
      return null;
    }

    console.log(`Found trip with status: ${tripData.status}`);

    const { data: travelersData, error: travelersError } = await supabase
        .from('travelers')
        .select('*')
        .eq('trip_id', tripData.id);
    
    if (travelersError) {
        console.error('Error fetching travelers for trip:', travelersError);
        // We can still return the trip data, maybe the form can handle missing travelers
    }

    const formData: Partial<TravelFormValues> = {
        emergencyContact: {
            firstName: tripData.emergency_first_name || '',
            lastName: tripData.emergency_last_name || '',
            email: tripData.emergency_email || '',
            phone: tripData.emergency_phone_number || '',
        },
        conditions: {
            cgvAccepted: tripData.terms_accepted || false,
            contractAccepted: tripData.contract_accepted || false,
        },
        signature: tripData.iam_nom || '',
        travelers: travelersData?.map(t => ({
            firstName: t.first_name,
            lastName: t.last_name,
            salutation: t.civility,
            dateOfBirth: t.birth_date ? parseISO(t.birth_date) : undefined,
            ageCategory: t.is_child ? 'child' : 'adult',
            email: t.email,
            phone: t.phone_number,
            address: {
                addressLine1: t.address_line1,
                addressLine2: t.address_line2 || undefined,
                postalCode: t.postal_code || undefined,
                city: t.city,
                country: t.country
            },
            passport: {
                number: t.passport_number,
                issuingCountry: t.passport_country,
                issueDate: t.passport_issued_date ? parseISO(t.passport_issued_date) : undefined,
                expiryDate: t.passport_expiration_date ? parseISO(t.passport_expiration_date) : undefined,
                visa: t.passport_visa || undefined
            },
            insurance: {
                cancellation: t.cancellation_insurance,
                supplemental: t.supplemental_insurance,
                comprehensive: t.comprehensive_insurance,
                declined: t.insurance_declined,
                alternative: {
                    company: t.other_insurance_company || '',
                    policyNumber: t.other_insurance_policy_number || '',
                    phone: t.other_insurance_phone_number || '',
                },
                remarks: t.insurance_notes || '',
                gdprConsent: t.gdpr_consent
            }
        })) || []
    };

    return { status: tripData.status as TripStatus, formData };
}

/**
 * Saves or updates the detailed travel form data (trip and travelers) to Supabase.
 * @param formData The combined travel form data.
 * @param initialDataId The ID of the corresponding initial data.
 * @param status The status to set for the trip ('inProgress' or 'completed').
 * @returns A promise resolving with the trip ID or null.
 */
export async function saveTravelFormData(formData: CombinedTravelData, initialDataId: string, status: TripStatus): Promise<{ tripId: string } | null> {
  if (!supabase) {
    console.error("Supabase client not initialized. Cannot save travel data.");
    return null;
  }
  console.log(`Attempting to save/update detailed travel data for initialDataId: ${initialDataId} with status: ${status}`);

  // Check if a trip already exists
  const { data: existingTrip, error: fetchError } = await supabase
    .from('trips')
    .select('id')
    .eq('initial_data_id', initialDataId)
    .maybeSingle();

  if (fetchError) {
    console.error('Error fetching existing trip data:', fetchError);
    return null;
  }

  const tripDataToSave = {
    initial_data_id: initialDataId,
    emergency_first_name: formData.emergencyContact.firstName,
    emergency_last_name: formData.emergencyContact.lastName,
    emergency_email: formData.emergencyContact.email,
    emergency_phone_number: formData.emergencyContact.phone,
    terms_accepted: formData.conditions.cgvAccepted,
    contract_accepted: formData.conditions.contractAccepted,
    iam_nom: formData.signature,
    status: status,
  };

  let tripId: string;

  if (existingTrip) {
    // UPDATE existing trip
    tripId = existingTrip.id;
    console.log(`Updating existing trip with ID: ${tripId}`);
    const { error: updateError } = await supabase
      .from('trips')
      .update(tripDataToSave)
      .eq('id', tripId);
    
    if (updateError) {
      console.error('Error updating trip data:', updateError);
      return null;
    }
  } else {
    // INSERT new trip
    console.log('No existing trip found. Inserting new trip.');
    const { data: insertResult, error: insertError } = await supabase
      .from('trips')
      .insert(tripDataToSave)
      .select('id')
      .single();

    if (insertError || !insertResult) {
      console.error('Error inserting new trip data:', insertError);
      return null;
    }
    tripId = insertResult.id;
  }
  
  console.log("Successfully saved trip data, ID:", tripId);

  // If there are existing travelers for this trip, delete them before inserting new ones.
  const { error: deleteError } = await supabase
    .from('travelers')
    .delete()
    .eq('trip_id', tripId);

  if (deleteError) {
      console.error('Error deleting existing travelers, aborting update:', deleteError);
      return null;
  }
  console.log(`Successfully deleted existing travelers for trip ID: ${tripId}. Now inserting new ones.`);

  const travelersData = formData.travelers.map((traveler: TravelerInfo) => ({
    trip_id: tripId,
    first_name: traveler.firstName,
    last_name: traveler.lastName,
    civility: traveler.salutation,
    birth_date: formatDateOnlyIsoSafe(traveler.dateOfBirth),
    is_child: traveler.ageCategory === 'child',
    email: traveler.email,
    phone_number: traveler.phone,
    address_line1: traveler.address.addressLine1,
    address_line2: traveler.address.addressLine2,
    postal_code: traveler.address.postalCode,
    city: traveler.address.city,
    country: traveler.address.country,
    passport_number: traveler.passport.number,
    passport_country: traveler.passport.issuingCountry,
    passport_issued_date: formatDateOnlyIsoSafe(traveler.passport.issueDate),
    passport_expiration_date: formatDateOnlyIsoSafe(traveler.passport.expiryDate),
    passport_visa: traveler.passport.visa,
    cancellation_insurance: traveler.insurance.cancellation,
    supplemental_insurance: traveler.insurance.supplemental,
    comprehensive_insurance: traveler.insurance.comprehensive,
    insurance_declined: traveler.insurance.declined,
    other_insurance_company: traveler.insurance.alternative?.company ?? null,
    other_insurance_policy_number: traveler.insurance.alternative?.policyNumber ?? null,
    other_insurance_phone_number: traveler.insurance.alternative?.phone ?? null,
    insurance_notes: traveler.insurance.remarks,
    gdpr_consent: traveler.insurance.gdprConsent,
  }));

  if (travelersData.length > 0) {
    const { data: travelersResult, error: travelersError } = await supabase
      .from('travelers')
      .insert(travelersData)
      .select();

    if (travelersError) {
      console.error('Error saving travelers data to Supabase:', travelersError);
      return null;
    }
    console.log(`Successfully saved ${travelersResult?.length ?? 0} travelers for trip ID: ${tripId}`);
  }

  return { tripId: tripId };
}
