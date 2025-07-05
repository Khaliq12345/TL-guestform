
import * as z from 'zod';

export const initialFormSchema = z.object({
  firstName: z.string().min(2, {
    message: 'Le prénom doit contenir au moins 2 caractères.',
  }),
  lastName: z.string().min(2, {
    message: 'Le nom doit contenir au moins 2 caractères.',
  }),
  bookingReference: z.string().min(3, {
    message: 'La référence doit contenir au moins 3 caractères.',
  }),
  tripName: z.string().min(2, {
    message: 'Le nom du voyage doit contenir au moins 2 caractères.',
  }),
  expertEmail: z.string().email({
    message: 'Adresse email invalide.',
  }),
   numberOfTravelers: z.preprocess(
     (val) => (val === '' ? undefined : Number(val)),
     z.number({ invalid_type_error: 'Doit être un nombre' }).int().min(1, {
       message: 'Le nombre de voyageurs doit être d\'au moins 1.',
     })
   ),
   numberOfChildren: z.preprocess(
     (val) => (val === '' ? 0 : Number(val)), // Default to 0 if empty string
     z.number({ invalid_type_error: 'Doit être un nombre' }).int().min(0, {
       message: 'Le nombre d\'enfants doit être d\'au moins 0.',
     })
   ),
  arrivalDate: z.date({
    required_error: 'Veuillez sélectionner une date d\'arrivée.',
    invalid_type_error: "Ce n'est pas une date !",
  }),
  departureDate: z.date({
    required_error: 'Veuillez sélectionner une date de départ.',
     invalid_type_error: "Ce n'est pas une date !",
  }),
  fixedDeparture: z.boolean().default(false), // Added depart_fixe field
  totalTripPrice: z.preprocess( // Added prix_total_voyage field
      (val) => (val === '' ? undefined : Number(val)),
      z.number({ required_error: 'Le prix total est requis.', invalid_type_error: 'Doit être un nombre' }).min(0, {
        message: 'Le prix ne peut pas être négatif.',
      })
  ),
}).refine((data) => data.departureDate >= data.arrivalDate, {
  message: 'La date de départ ne peut pas être antérieure à la date d\'arrivée.',
  path: ['departureDate'], // Set the error path to the dateDepart field
}).refine((data) => (data.numberOfChildren === undefined || data.numberOfTravelers === undefined) || data.numberOfChildren < data.numberOfTravelers, { // Ensure values are defined before comparing
    message: "Le nombre d'enfants doit être inférieur au nombre total de voyageurs.",
    path: ["numberOfChildren"],
});


export type InitialFormData = z.infer<typeof initialFormSchema>;


// --- Schemas for TravelForm ---

export const addressSchema = z.object({
    addressLine1: z.string().min(2, { message: 'L\'adresse 1 doit contenir au moins 2 caractères.' }),
    addressLine2: z.string().optional(),
    postalCode: z.string().optional(), // Removed min length validation
    city: z.string().min(2, { message: 'La ville doit contenir au moins 2 caractères.' }),
    country: z.string().min(2, { message: 'Le pays doit contenir au moins 2 caractères.' }),
});

export const passportSchema = z.object({
    number: z.string().min(5, { message: 'Le numéro de passeport doit contenir au moins 5 caractères.' }),
    issuingCountry: z.string().min(2, { message: 'Le pays émetteur doit contenir au moins 2 caractères.' }),
    issueDate: z.date({ required_error: 'Veuillez sélectionner une date de délivrance.' }),
    expiryDate: z.date({ required_error: 'Veuillez sélectionner une date d\'expiration.' }),
    visa: z.string().optional(),
}).refine((data) => {
     // Ensure both dates are valid Date objects before comparing
     const issueDate = data.issueDate instanceof Date && !isNaN(data.issueDate.getTime()) ? data.issueDate : null;
     const expiryDate = data.expiryDate instanceof Date && !isNaN(data.expiryDate.getTime()) ? data.expiryDate : null;
     if (!issueDate || !expiryDate) {
        // Allow validation to pass if dates are not yet valid, other rules will catch them
         return true;
     }
    return expiryDate > issueDate;
 }, {
     message: 'La date d\'expiration doit être postérieure à la date de délivrance.',
     path: ['expiryDate'],
 });


export const otherInsuranceSchema = z.object({
      company: z.string().optional(),
      policyNumber: z.string().optional(),
      phone: z.string().optional(),
});

export const insuranceSchema = z.object({
    cancellation: z.boolean().default(false),
    supplemental: z.boolean().default(false),
    comprehensive: z.boolean().default(false),
    declined: z.boolean().default(false),
    alternative: otherInsuranceSchema.optional(),
    remarks: z.string().optional(),
    gdprConsent: z.boolean().default(false).refine(val => val === true, { message: 'Veuillez accepter la suppression des données après le voyage.' }), // GDPR consent moved here
  }).refine(data => {
    // If declined is true, then the other fields in 'alternative' become required
    if (data.declined) {
      return data.alternative?.company && data.alternative.company.trim() !== '' &&
             data.alternative?.policyNumber && data.alternative.policyNumber.trim() !== '' &&
             data.alternative?.phone && data.alternative.phone.trim() !== '';
    }
    return true; // Otherwise, no specific requirement based on 'declined'
  }, {
    message: "Si l'assurance est refusée, veuillez fournir les détails de l'assurance alternative (compagnie*, contrat*, tel.*).",
    // Target a more general path or specific fields based on which one is missing
    path: ["alternative"], // Point to the 'alternative' object itself
});


export const travelerSchema = z.object({
  firstName: z.string().min(2, { message: 'Le prénom doit contenir au moins 2 caractères.' }),
  lastName: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères.' }),
  salutation: z.string().refine(value => /^[12]$/.test(value), { message: 'La civilité est requise (m. ou mme.).' }),
  dateOfBirth: z.date({ required_error: 'Veuillez sélectionner une date de naissance.' }),
  ageCategory: z.enum(['adult', 'child']), // Use enum for clarity
  email: z.string().email({ message: 'Adresse email invalide.' }),
  phone: z.string().min(10, { message: 'Le numéro de téléphone doit contenir au moins 10 caractères.' }),
  address: addressSchema,
  passport: passportSchema,
  insurance: insuranceSchema,
});

export const emergencyContactSchema = z.object({
  firstName: z.string().min(2, { message: 'Le prénom doit contenir au moins 2 caractères.' }),
  lastName: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères.' }),
  email: z.string().email({ message: 'Adresse email invalide.' }),
  phone: z.string().min(10, { message: 'Le numéro de téléphone doit contenir au moins 10 caractères.' }),
});

export const termsAndConditionsSchema = z.object({
  cgvAccepted: z.boolean().default(false).refine(val => val === true, { message: 'Vous devez accepter les conditions générales de vente.' }),
  contractAccepted: z.boolean().default(false).refine(val => val === true, { message: 'Vous devez accepter le contrat de voyage.' }),
});

export const travelFormSchema = z.object({
  travelers: z.array(travelerSchema).min(1, { message: 'Au moins un voyageur est requis.' }),
  emergencyContact: emergencyContactSchema,
  conditions: termsAndConditionsSchema,
  signature: z.string().min(2, { message: 'La signature (nom complet) doit contenir au moins 2 caractères.' }),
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
    travelers: Array<Omit<TravelerInfo, 'passport' | 'dateOfBirth' | 'address' | 'insurance'> & {
        dateOfBirth?: Date | string; // Allow string for flexibility
        address: AddressInfo; // Keep original type
        passport: Omit<PassportInfo, 'issueDate' | 'expiryDate'> & {
            issueDate?: Date | string; // Allow string
            expiryDate?: Date | string; // Allow string
        };
        insurance: Omit<InsuranceInfo, 'alternative'> & { // Keep original type, ensure 'alternative' is handled
            alternative?: {
                company?: string | null; // Ensure optionality matches DB/schema
                policyNumber?: string | null;
                phone?: string | null;
            }
        };
    }>;
    arrivalDate?: Date | string; // Allow string
    departureDate?: Date | string; // Allow string
};
