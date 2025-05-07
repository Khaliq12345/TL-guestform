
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
    ...formData,
    dateArrivee: formData.dateArrivee ? formatISO(formData.dateArrivee, { representation: 'date' }) : null,
    dateDepart: formData.dateDepart ? formatISO(formData.dateDepart, { representation: 'date' }) : null,
    nombreVoyageurs: formData.nombreVoyageurs,
    nombreEnfants: formData.nombreEnfants ?? 0,
    depart_fixe: formData.depart_fixe, // Map to DB column
    prix_total_voyage: formData.prix_total_voyage, // Map to DB column
  };

  // Debug: Log the data being sent
  console.log("Saving initial data to Supabase:", dataToSave);

  const { data, error } = await supabase
    .from('travel_initial_data') // Make sure this table exists in your Supabase project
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
    .from('travel_initial_data')
    .select('prenom, nom, referenceVoyage, emailExpert, nombreVoyageurs, nombreEnfants, dateArrivee, dateDepart, depart_fixe, prix_total_voyage') // Select new fields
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

  const dateArrivee = parseDbDate(dbData.dateArrivee);
  const dateDepart = parseDbDate(dbData.dateDepart);

  if (!dateArrivee || !dateDepart) {
    console.error(`Invalid date format fetched from DB for ID ${id}. Arrivee: ${dbData.dateArrivee}, Depart: ${dbData.dateDepart}`);
    // Don't necessarily fail if dates are invalid, but log it. The schema validation should catch this later if required.
     // return null; // Cannot proceed without valid dates
  }

  // Prepare the data structure matching InitialFormData, handling potential nulls/types from DB
  const formData: Partial<InitialFormData> = {
    prenom: dbData.prenom ?? '',
    nom: dbData.nom ?? '',
    referenceVoyage: dbData.referenceVoyage ?? '',
    emailExpert: dbData.emailExpert ?? '',
    // Ensure numbers are parsed correctly, providing defaults
    nombreVoyageurs: typeof dbData.nombreVoyageurs === 'number' ? dbData.nombreVoyageurs : parseInt(String(dbData.nombreVoyageurs || '1'), 10),
    nombreEnfants: typeof dbData.nombreEnfants === 'number' ? dbData.nombreEnfants : parseInt(String(dbData.nombreEnfants || '0'), 10),
    dateArrivee: dateArrivee, // Keep as Date or undefined
    dateDepart: dateDepart, // Keep as Date or undefined
    depart_fixe: typeof dbData.depart_fixe === 'boolean' ? dbData.depart_fixe : false, // Handle potential null/undefined from DB
    prix_total_voyage: typeof dbData.prix_total_voyage === 'number' ? dbData.prix_total_voyage : parseFloat(String(dbData.prix_total_voyage || '0')), // Handle potential null/undefined/string
  };

   // Validate the fetched and parsed data against the schema
   const validationResult = initialFormSchema.safeParse(formData);
   if (!validationResult.success) {
     console.error("Fetched data failed validation:", validationResult.error.flatten());
     // Decide how to handle validation failure - return null, throw, or return potentially incomplete data
     return null; // Returning null if validation fails
   }


  return validationResult.data as InitialFormData; // Return validated data, cast back to full type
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
  return formatISO(dateObj); // formatISO handles timezone conversion appropriately for timestamps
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
 * Saves the detailed travel form data (voyage and voyageurs) to Supabase.
 * @param formData The combined travel form data including travelers, emergency contact, etc.
 * @param initialDataId The ID of the corresponding record in travel_initial_data.
 * @returns A promise that resolves with the ID of the created voyage record or null if an error occurs.
 */
export async function saveTravelFormData(formData: CombinedTravelData, initialDataId: string): Promise<{ voyageId: string } | null> {
  console.log("Attempting to save detailed travel data for initialDataId:", initialDataId);
  // --- 1. Save the main 'voyage' record ---
  const voyageData = {
    initial_data_id: initialDataId,
    urgence_prenom: formData.urgence.prenom,
    urgence_nom: formData.urgence.nom,
    urgence_email: formData.urgence.email,
    urgence_telephone: formData.urgence.telephone,
    cgv_acceptees: formData.conditions.cgvAcceptees,
    contrat_accepte: formData.conditions.contratAccepte,
    iam_nom: formData.iamNom,
  };

  console.log("Voyage data to insert:", voyageData);

  const { data: voyageResult, error: voyageError } = await supabase
    .from('voyage')
    .insert([voyageData])
    .select('id')
    .single();

  if (voyageError || !voyageResult) {
    console.error('Error saving voyage data to Supabase:', voyageError);
     // Provide more specific error feedback if possible
     if (voyageError?.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation on voyage table. Check if initial_data_id exists.");
     }
    return null;
  }

  const voyageId = voyageResult.id;
  console.log("Successfully saved voyage data, ID:", voyageId);

  // --- 2. Save each 'voyageur' record ---
  // Ensure traveler.assurance.autre exists before accessing its properties
    const voyageursData = formData.travelers.map((traveler: TravelerInfo) => ({
      voyage_id: voyageId,
      prenom: traveler.prenom,
      nom: traveler.nom,
      civ_idx: traveler.civIdx,
      date_naissance: formatDateOnlyIsoSafe(traveler.dateNaissance), // Format as yyyy-MM-dd
      est_enfant: traveler.estEnfant === 'child', // Store as boolean
      email: traveler.email,
      tel: traveler.tel,
      adresse_ligne1: traveler.adresse.ligne1,
      adresse_ligne2: traveler.adresse.ligne2,
      adresse_code_postal: traveler.adresse.codePostal,
      adresse_ville: traveler.adresse.ville,
      adresse_pays: traveler.adresse.pays,
      passeport_numero: traveler.passeport.numero,
      passeport_pays: traveler.passeport.pays,
      passeport_date_delivrance: formatDateOnlyIsoSafe(traveler.passeport.dateDelivrance), // Format as yyyy-MM-dd
      passeport_date_expiration: formatDateOnlyIsoSafe(traveler.passeport.dateExpiration), // Format as yyyy-MM-dd
      passeport_visa: traveler.passeport.visa,
      assurance_annulation: traveler.assurance.shantiAnnulation,
      assurance_complementaire: traveler.assurance.shantiComplementaire,
      assurance_multirisque: traveler.assurance.shantiMultirisque,
      assurance_refusee: traveler.assurance.refused,
      // Safely access 'autre' properties
      assurance_autre_compagnie: traveler.assurance.autre?.compagnie ?? null,
      assurance_autre_contrat: traveler.assurance.autre?.contrat ?? null,
      assurance_autre_telephone: traveler.assurance.autre?.telephone ?? null,
      assurance_remarques: traveler.assurance.remarques,
      gdpr_consent: traveler.assurance.gdprConsent,
    }));


  console.log("Voyageurs data to insert:", voyageursData);


  const { data: voyageursResult, error: voyageursError } = await supabase
    .from('voyageur')
    .insert(voyageursData)
     .select(); // Select to confirm insertion, optional

  if (voyageursError) {
    console.error('Error saving voyageurs data to Supabase:', voyageursError);
    // Optionally attempt to delete the created 'voyage' record for consistency
     console.log(`Attempting to delete voyage record ${voyageId} due to voyager save error.`);
     await supabase.from('voyage').delete().match({ id: voyageId });
     console.log(`Voyage record ${voyageId} deletion attempt finished.`);
    // Provide more specific error feedback if possible
     if (voyageursError?.message.includes('violates foreign key constraint')) {
        console.error("Foreign key violation on voyageur table. Check if voyage_id is correct.");
     } else if (voyageursError?.message.includes('type')) {
         console.error("Data type mismatch for voyageur. Check column types (especially dates).");
     }
    return null;
  }

  console.log(`Successfully saved ${voyageursResult?.length ?? 0} voyageurs for voyage ID: ${voyageId}`);

  return { voyageId }; // Return the ID of the main voyage record
}

