
import * as z from 'zod';

export const initialFormSchema = z.object({
  prenom: z.string().min(2, {
    message: 'Le prénom doit contenir au moins 2 caractères.',
  }),
  nom: z.string().min(2, {
    message: 'Le nom doit contenir au moins 2 caractères.',
  }),
  referenceVoyage: z.string().min(3, {
    message: 'La référence doit contenir au moins 3 caractères.',
  }),
  nom_du_voyage: z.string().min(2, {
    message: 'Le nom du voyage doit contenir au moins 2 caractères.',
  }),
  emailExpert: z.string().email({
    message: 'Adresse email invalide.',
  }),
   nombreVoyageurs: z.preprocess(
     (val) => (val === '' ? undefined : Number(val)),
     z.number({ invalid_type_error: 'Doit être un nombre' }).int().min(1, {
       message: 'Le nombre de voyageurs doit être d\'au moins 1.',
     })
   ),
   nombreEnfants: z.preprocess(
     (val) => (val === '' ? 0 : Number(val)), // Default to 0 if empty string
     z.number({ invalid_type_error: 'Doit être un nombre' }).int().min(0, {
       message: 'Le nombre d\'enfants doit être d\'au moins 0.',
     })
   ),
  dateArrivee: z.date({
    required_error: 'Veuillez sélectionner une date d\'arrivée.',
    invalid_type_error: "Ce n'est pas une date !",
  }),
  dateDepart: z.date({
    required_error: 'Veuillez sélectionner une date de départ.',
     invalid_type_error: "Ce n'est pas une date !",
  }),
  depart_fixe: z.boolean().default(false), // Added depart_fixe field
  prix_total_voyage: z.preprocess( // Added prix_total_voyage field
      (val) => (val === '' ? undefined : Number(val)),
      z.number({ required_error: 'Le prix total est requis.', invalid_type_error: 'Doit être un nombre' }).min(0, {
        message: 'Le prix ne peut pas être négatif.',
      })
  ),
}).refine((data) => data.dateDepart >= data.dateArrivee, {
  message: 'La date de départ ne peut pas être antérieure à la date d\'arrivée.',
  path: ['dateDepart'], // Set the error path to the dateDepart field
}).refine((data) => (data.nombreEnfants === undefined || data.nombreVoyageurs === undefined) || data.nombreEnfants < data.nombreVoyageurs, { // Ensure values are defined before comparing
    message: "Le nombre d'enfants doit être inférieur au nombre total de voyageurs.",
    path: ["nombreEnfants"],
});


export type InitialFormData = z.infer<typeof initialFormSchema>;


// --- Schemas for TravelForm ---

export const addressSchema = z.object({
    ligne1: z.string().min(2, { message: 'L\'adresse 1 doit contenir au moins 2 caractères.' }),
    ligne2: z.string().optional(),
    codePostal: z.string().optional(), // Removed min length validation
    ville: z.string().min(2, { message: 'La ville doit contenir au moins 2 caractères.' }),
    pays: z.string().min(2, { message: 'Le pays doit contenir au moins 2 caractères.' }),
});

export const passportSchema = z.object({
    numero: z.string().min(5, { message: 'Le numéro de passeport doit contenir au moins 5 caractères.' }),
    pays: z.string().min(2, { message: 'Le pays émetteur doit contenir au moins 2 caractères.' }),
    dateDelivrance: z.date({ required_error: 'Veuillez sélectionner une date de délivrance.' }),
    dateExpiration: z.date({ required_error: 'Veuillez sélectionner une date d\'expiration.' }),
    visa: z.string().optional(),
}).refine((data) => {
     // Ensure both dates are valid Date objects before comparing
     const issueDate = data.dateDelivrance instanceof Date && !isNaN(data.dateDelivrance.getTime()) ? data.dateDelivrance : null;
     const expiryDate = data.dateExpiration instanceof Date && !isNaN(data.dateExpiration.getTime()) ? data.dateExpiration : null;
     if (!issueDate || !expiryDate) {
        // Allow validation to pass if dates are not yet valid, other rules will catch them
         return true;
     }
    return expiryDate > issueDate;
 }, {
     message: 'La date d\'expiration doit être postérieure à la date de délivrance.',
     path: ['dateExpiration'],
 });


export const otherInsuranceSchema = z.object({
      compagnie: z.string().optional(),
      contrat: z.string().optional(),
      telephone: z.string().optional(),
});

export const insuranceSchema = z.object({
    shantiAnnulation: z.boolean().default(false),
    shantiComplementaire: z.boolean().default(false),
    shantiMultirisque: z.boolean().default(false),
    refused: z.boolean().default(false),
    autre: otherInsuranceSchema.optional(),
    remarques: z.string().optional(),
    gdprConsent: z.boolean().default(false).refine(val => val === true, { message: 'Veuillez accepter la suppression des données après le voyage.' }), // GDPR consent moved here
  }).refine(data => {
    // If refused is true, then the other fields in 'autre' become required
    if (data.refused) {
      return data.autre?.compagnie && data.autre.compagnie.trim() !== '' &&
             data.autre?.contrat && data.autre.contrat.trim() !== '' &&
             data.autre?.telephone && data.autre.telephone.trim() !== '';
    }
    return true; // Otherwise, no specific requirement based on 'refused'
  }, {
    message: "Si l'assurance est refusée, veuillez fournir les détails de l'assurance alternative (compagnie*, contrat*, tel.*).",
    // Target a more general path or specific fields based on which one is missing
    path: ["autre"], // Point to the 'autre' object itself
});


export const travelerSchema = z.object({
  prenom: z.string().min(2, { message: 'Le prénom doit contenir au moins 2 caractères.' }),
  nom: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères.' }),
  civIdx: z.string().refine(value => /^[12]$/.test(value), { message: 'La civilité est requise (m. ou mme.).' }),
  dateNaissance: z.date({ required_error: 'Veuillez sélectionner une date de naissance.' }),
  estEnfant: z.enum(['adult', 'child']), // Use enum for clarity
  email: z.string().email({ message: 'Adresse email invalide.' }),
  tel: z.string().min(10, { message: 'Le numéro de téléphone doit contenir au moins 10 caractères.' }),
  adresse: addressSchema,
  passeport: passportSchema,
  assurance: insuranceSchema,
});

export const emergencyContactSchema = z.object({
  prenom: z.string().min(2, { message: 'Le prénom doit contenir au moins 2 caractères.' }),
  nom: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères.' }),
  email: z.string().email({ message: 'Adresse email invalide.' }),
  telephone: z.string().min(10, { message: 'Le numéro de téléphone doit contenir au moins 10 caractères.' }),
});

export const termsAndConditionsSchema = z.object({
  cgvAcceptees: z.boolean().default(false).refine(val => val === true, { message: 'Vous devez accepter les conditions générales de vente.' }),
  contratAccepte: z.boolean().default(false).refine(val => val === true, { message: 'Vous devez accepter le contrat de voyage.' }),
});

export const travelFormSchema = z.object({
  travelers: z.array(travelerSchema).min(1, { message: 'Au moins un voyageur est requis.' }),
  urgence: emergencyContactSchema,
  conditions: termsAndConditionsSchema,
  iamNom: z.string().min(2, { message: 'La signature (nom complet) doit contenir au moins 2 caractères.' }),
});

// Type for the data collected *only* by TravelForm
export type TravelFormValues = z.infer<typeof travelFormSchema>;
export type TravelerInfo = z.infer<typeof travelerSchema>;
export type AddressInfo = z.infer<typeof addressSchema>;
export type PassportInfo = z.infer<typeof passportSchema>;
export type InsuranceInfo = z.infer<typeof insuranceSchema>;
export type EmergencyContactInfo = z.infer<typeof emergencyContactSchema>;
export type TermsAndConditionsInfo = z.infer<typeof termsAndConditionsSchema>;


// Type for combined data used internally and for HTML generation / Supabase submission
export type CombinedTravelData = TravelFormValues & InitialFormData & {
    // Ensure dates within travelers are potentially Date objects for HTML generator
    // but might be strings if coming directly from RHF/JSON
    travelers: Array<Omit<TravelerInfo, 'passeport' | 'dateNaissance' | 'adresse' | 'assurance'> & {
        dateNaissance?: Date | string; // Allow string for flexibility
        adresse: AddressInfo; // Keep original type
        passeport: Omit<PassportInfo, 'dateDelivrance' | 'dateExpiration'> & {
            dateDelivrance?: Date | string; // Allow string
            dateExpiration?: Date | string; // Allow string
        };
        assurance: Omit<InsuranceInfo, 'autre'> & { // Keep original type, ensure 'autre' is handled
            autre?: {
                compagnie?: string | null; // Ensure optionality matches DB/schema
                contrat?: string | null;
                telephone?: string | null;
            }
        };
    }>;
    dateArrivee?: Date | string; // Allow string
    dateDepart?: Date | string; // Allow string
    // depart_fixe and prix_total_voyage are already in InitialFormData
};
