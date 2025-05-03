
import * as z from 'zod';

export const initialFormSchema = z.object({
  prenom: z.string().min(2, {
    message: 'Le prénom doit contenir au moins 2 caractères.', // Already sentence case
  }),
  nom: z.string().min(2, {
    message: 'Le nom doit contenir au moins 2 caractères.', // Already sentence case
  }),
  referenceVoyage: z.string().min(3, {
    message: 'La référence doit contenir au moins 3 caractères.', // Already sentence case
  }),
  // Ensure numbers are parsed correctly, handling potential empty strings or NaN
   nombreVoyageurs: z.preprocess(
     (val) => (val === '' ? undefined : Number(val)),
     z.number({ invalid_type_error: 'Doit être un nombre' }).int().min(1, {
       message: 'Le nombre de voyageurs doit être d\'au moins 1.', // Already sentence case
     })
   ),
   nombreEnfants: z.preprocess(
     (val) => (val === '' ? undefined : Number(val)),
     z.number({ invalid_type_error: 'Doit être un nombre' }).int().min(0, {
       message: 'Le nombre d\'enfants doit être d\'au moins 0.', // Already sentence case
     }).optional().default(0) // Make optional and default to 0 if empty
   ),
  dateArrivee: z.date({
    required_error: 'Veuillez sélectionner une date d\'arrivée.', // Already sentence case
    invalid_type_error: "Ce n'est pas une date !", // Already sentence case
  }),
  dateDepart: z.date({
    required_error: 'Veuillez sélectionner une date de départ.', // Already sentence case
     invalid_type_error: "Ce n'est pas une date !", // Already sentence case
  }),
}).refine((data) => data.dateDepart >= data.dateArrivee, {
  message: 'La date de départ ne peut pas être antérieure à la date d\'arrivée.', // Already sentence case
  path: ['dateDepart'], // Set the error path to the dateDepart field
}).refine((data) => data.nombreEnfants < data.nombreVoyageurs, { // Children must be less than total travelers
    message: "Le nombre d'enfants doit être inférieur au nombre total de voyageurs.", // Updated to sentence case
    path: ["nombreEnfants"],
});


export type InitialFormData = z.infer<typeof initialFormSchema>;


// --- Schemas for TravelForm ---

export const addressSchema = z.object({
    ligne1: z.string().min(2, { message: 'L\'adresse 1 doit contenir au moins 2 caractères.' }), // Updated to sentence case
    ligne2: z.string().optional(),
    codePostal: z.string().optional(), // Removed min length validation
    ville: z.string().min(2, { message: 'La ville doit contenir au moins 2 caractères.' }), // Already sentence case
    pays: z.string().min(2, { message: 'Le pays doit contenir au moins 2 caractères.' }), // Already sentence case
});

export const passportSchema = z.object({
    numero: z.string().min(5, { message: 'Le numéro de passeport doit contenir au moins 5 caractères.' }), // Already sentence case
    pays: z.string().min(2, { message: 'Le pays émetteur doit contenir au moins 2 caractères.' }), // Already sentence case
    dateDelivrance: z.date({ required_error: 'Veuillez sélectionner une date de délivrance.' }), // Already sentence case
    dateExpiration: z.date({ required_error: 'Veuillez sélectionner une date d\'expiration.' }), // Already sentence case
    visa: z.string().optional(),
}).refine((data) => data.dateExpiration > data.dateDelivrance, {
    message: 'La date d\'expiration doit être postérieure à la date de délivrance.', // Already sentence case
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
      return data.autre?.compagnie && data.autre?.contrat && data.autre?.telephone;
    }
    return true; // Otherwise, no specific requirement based on 'refused'
  }, {
    message: "Si l'assurance est refusée, veuillez fournir les détails de l'assurance alternative (compagnie*, contrat*, tel.*).", // Updated to sentence case
    // Target a more general path or specific fields based on which one is missing
    path: ["autre.compagnie"], // Example path, can be refined
});


export const travelerSchema = z.object({
  prenom: z.string().min(2, { message: 'Le prénom doit contenir au moins 2 caractères.' }), // Already sentence case
  nom: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères.' }), // Already sentence case
  civIdx: z.string().refine(value => /^[12]$/.test(value), { message: 'La civilité est requise (m. ou mme.).' }), // Updated to sentence case (lowercase abbreviations)
  dateNaissance: z.date({ required_error: 'Veuillez sélectionner une date de naissance.' }), // Already sentence case
  estEnfant: z.enum(['adult', 'child']), // Use enum for clarity
  email: z.string().email({ message: 'Adresse email invalide.' }), // Already sentence case
  tel: z.string().min(10, { message: 'Le numéro de téléphone doit contenir au moins 10 caractères.' }), // Already sentence case
  adresse: addressSchema,
  passeport: passportSchema,
  assurance: insuranceSchema,
  // gdprConsent is now inside insuranceSchema
});

export const emergencyContactSchema = z.object({
  prenom: z.string().min(2, { message: 'Le prénom doit contenir au moins 2 caractères.' }), // Already sentence case
  nom: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères.' }), // Already sentence case
  email: z.string().email({ message: 'Adresse email invalide.' }), // Already sentence case
  telephone: z.string().min(10, { message: 'Le numéro de téléphone doit contenir au moins 10 caractères.' }), // Already sentence case
});

export const termsAndConditionsSchema = z.object({
  cgvAcceptees: z.boolean().default(false).refine(val => val === true, { message: 'Vous devez accepter les conditions générales de vente.' }), // Already sentence case
  contratAccepte: z.boolean().default(false).refine(val => val === true, { message: 'Vous devez accepter le contrat de voyage.' }), // Already sentence case
});

export const travelFormSchema = z.object({
  travelers: z.array(travelerSchema).min(1, { message: 'Au moins un voyageur est requis.' }), // Already sentence case
  urgence: emergencyContactSchema,
  conditions: termsAndConditionsSchema,
  iamNom: z.string().min(2, { message: 'La signature (nom complet) doit contenir au moins 2 caractères.' }), // Already sentence case
});

// Add Combined type including InitialFormData
export type FullTravelFormData = z.infer<typeof travelFormSchema> & InitialFormData;

export type TravelFormValues = z.infer<typeof travelFormSchema>;
export type TravelerInfo = z.infer<typeof travelerSchema>;
export type AddressInfo = z.infer<typeof addressSchema>;
export type PassportInfo = z.infer<typeof passportSchema>;
export type InsuranceInfo = z.infer<typeof insuranceSchema>;
export type EmergencyContactInfo = z.infer<typeof emergencyContactSchema>;
export type TermsAndConditionsInfo = z.infer<typeof termsAndConditionsSchema>;
