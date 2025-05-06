
import { supabase } from '@/lib/supabaseClient';
import type { InitialFormData } from '@/lib/form-schemas';
import { parseISO, formatISO } from 'date-fns';

/**
 * Saves the initial form data to Supabase.
 * @param formData The initial form data.
 * @returns A promise that resolves with the ID of the saved record or null if an error occurs.
 */
export async function saveInitialFormData(formData: InitialFormData): Promise<{ id: string } | null> {
  // Ensure dates are in ISO string format for Supabase
  // Supabase client usually handles Date objects correctly for 'date' or 'timestamp' columns,
  // but explicitly formatting to ISO string is safer for 'date' columns.
  const dataToSave = {
    ...formData,
    dateArrivee: formatISO(formData.dateArrivee, { representation: 'date' }),
    dateDepart: formatISO(formData.dateDepart, { representation: 'date' }),
  };

  const { data, error } = await supabase
    .from('travel_initial_data') // Make sure this table exists in your Supabase project
    .insert([dataToSave])
    .select('id') // Select only the id of the inserted row
    .single(); // Expect a single row back

  if (error) {
    console.error('Error saving initial form data to Supabase:', error);
    return null;
  }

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
    .select('prenom, nom, referenceVoyage, emailExpert, nombreVoyageurs, nombreEnfants, dateArrivee, dateDepart')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching initial form data from Supabase:', error);
    if (error.code === 'PGRST116') { // code for "No rows found"
        return null; // Explicitly return null if no record found
    }
    // For other errors, still log and return null or rethrow
    return null;
  }

  if (!dbData) {
    return null;
  }

  let parsedDateArrivee: Date;
  let parsedDateDepart: Date;

  try {
    if (!dbData.dateArrivee) throw new Error('La date d\'arrivée est manquante dans les données de la base de données.');
    parsedDateArrivee = parseISO(dbData.dateArrivee as string); // Cast to string as Supabase returns date as string
    if (isNaN(parsedDateArrivee.getTime())) throw new Error('Date d\'arrivée invalide provenant de la base de données.');
  } catch (e) {
    console.error("Erreur lors de l'analyse de dateArrivee depuis Supabase:", e);
    return null;
  }

  try {
    if (!dbData.dateDepart) throw new Error('La date de départ est manquante dans les données de la base de données.');
    parsedDateDepart = parseISO(dbData.dateDepart as string); // Cast to string
    if (isNaN(parsedDateDepart.getTime())) throw new Error('Date de départ invalide provenant de la base de données.');
  } catch (e) {
    console.error("Erreur lors de l'analyse de dateDepart depuis Supabase:", e);
    return null;
  }
  
  const formData: InitialFormData = {
    prenom: dbData.prenom,
    nom: dbData.nom,
    referenceVoyage: dbData.referenceVoyage,
    emailExpert: dbData.emailExpert,
    nombreVoyageurs: Number(dbData.nombreVoyageurs),
    nombreEnfants: Number(dbData.nombreEnfants),
    dateArrivee: parsedDateArrivee,
    dateDepart: parsedDateDepart,
  };

  return formData;
}
