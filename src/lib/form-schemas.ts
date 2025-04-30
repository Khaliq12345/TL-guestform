
import * as z from 'zod';

export const initialFormSchema = z.object({
  prenom: z.string().min(2, {
    message: 'First name must be at least 2 characters.',
  }),
  nom: z.string().min(2, {
    message: 'Last name must be at least 2 characters.',
  }),
  referenceVoyage: z.string().min(3, {
    message: 'Reference must be at least 3 characters.',
  }),
  // Ensure numbers are parsed correctly, handling potential empty strings or NaN
   nombreVoyageurs: z.preprocess(
     (val) => (val === '' ? undefined : Number(val)),
     z.number({ invalid_type_error: 'Must be a number' }).int().min(1, {
       message: 'Number of travelers must be at least 1.',
     })
   ),
   nombreEnfants: z.preprocess(
     (val) => (val === '' ? undefined : Number(val)),
     z.number({ invalid_type_error: 'Must be a number' }).int().min(0, {
       message: 'Number of children must be at least 0.',
     }).optional().default(0) // Make optional and default to 0 if empty
   ),
  dateArrivee: z.date({
    required_error: 'Please select an arrival date.',
    invalid_type_error: "That's not a date!",
  }),
  dateDepart: z.date({
    required_error: 'Please select a departure date.',
     invalid_type_error: "That's not a date!",
  }),
}).refine((data) => data.dateDepart >= data.dateArrivee, {
  message: 'Departure date cannot be earlier than arrival date.',
  path: ['dateDepart'], // Set the error path to the dateDepart field
}).refine((data) => data.nombreEnfants < data.nombreVoyageurs, {
    message: "Number of children must be less than the total number of travelers.",
    path: ["nombreEnfants"],
});


export type InitialFormData = z.infer<typeof initialFormSchema>;


// --- Schemas for TravelForm ---

export const addressSchema = z.object({
    ligne1: z.string().min(2, { message: 'Address line 1 must be at least 2 characters.' }),
    ligne2: z.string().optional(),
    codePostal: z.string().min(5, { message: 'Postal code must be at least 5 characters.' }),
    ville: z.string().min(2, { message: 'City must be at least 2 characters.' }),
    pays: z.string().min(2, { message: 'Country must be at least 2 characters.' }),
});

export const passportSchema = z.object({
    numero: z.string().min(5, { message: 'Passport number must be at least 5 characters.' }),
    pays: z.string().min(2, { message: 'Issuing country must be at least 2 characters.' }),
    dateDelivrance: z.date({ required_error: 'Please select an issue date.' }),
    dateExpiration: z.date({ required_error: 'Please select an expiration date.' }),
    visa: z.string().optional(),
}).refine((data) => data.dateExpiration > data.dateDelivrance, {
    message: 'Expiration date must be after issue date.',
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
  }).refine(data => {
    // If refused is true, then the other fields in 'autre' become required
    if (data.refused) {
      return data.autre?.compagnie && data.autre?.contrat && data.autre?.telephone;
    }
    return true; // Otherwise, no specific requirement based on 'refused'
  }, {
    message: "If insurance is refused, please provide alternative insurance details (Company, Contract, Phone).",
    // You might want to refine the path based on which field is missing,
    // but a general message might suffice. Targeting 'autre' or a specific subfield.
    path: ["autre.compagnie"], // Example path, adjust as needed
});


export const travelerSchema = z.object({
  prenom: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  nom: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  civIdx: z.string().refine(value => /^[12]$/.test(value), { message: 'Salutation is required (Mr. or Mrs.).' }), // Ensure it's '1' or '2'
  dateNaissance: z.date({ required_error: 'Please select a birth date.' }),
  estEnfant: z.enum(['adult', 'child']), // Use enum for clarity
  email: z.string().email({ message: 'Invalid email address.' }),
  tel: z.string().min(10, { message: 'Phone number must be at least 10 characters.' }),
  adresse: addressSchema,
  passeport: passportSchema,
  assurance: insuranceSchema,
  gdprConsent: z.boolean().default(false).refine(val => val === true, { message: 'GDPR consent is required.' }), // Ensure consent is given
});

export const emergencyContactSchema = z.object({
  prenom: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  nom: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  telephone: z.string().min(10, { message: 'Phone number must be at least 10 characters.' }),
});

export const termsAndConditionsSchema = z.object({
  cgvAcceptees: z.boolean().default(false).refine(val => val === true, { message: 'You must accept the Terms and Conditions.' }),
  contratAccepte: z.boolean().default(false).refine(val => val === true, { message: 'You must accept the Contract.' }),
});

export const travelFormSchema = z.object({
  // Include initial form data fields if they need to be part of the final submission
  // prenom: initialFormSchema.shape.prenom,
  // nom: initialFormSchema.shape.nom,
  // referenceVoyage: initialFormSchema.shape.referenceVoyage,
  // nombreVoyageurs: initialFormSchema.shape.nombreVoyageurs,
  // nombreEnfants: initialFormSchema.shape.nombreEnfants,
  // dateArrivee: initialFormSchema.shape.dateArrivee,
  // dateDepart: initialFormSchema.shape.dateDepart,

  travelers: z.array(travelerSchema).min(1, { message: 'At least one traveler is required.' }),
  urgence: emergencyContactSchema,
  conditions: termsAndConditionsSchema,
  iamNom: z.string().min(2, { message: 'Full name signature must be at least 2 characters.' }),
});

export type TravelFormValues = z.infer<typeof travelFormSchema>;
export type TravelerInfo = z.infer<typeof travelerSchema>;
export type AddressInfo = z.infer<typeof addressSchema>;
export type PassportInfo = z.infer<typeof passportSchema>;
export type InsuranceInfo = z.infer<typeof insuranceSchema>;
export type EmergencyContactInfo = z.infer<typeof emergencyContactSchema>;
export type TermsAndConditionsInfo = z.infer<typeof termsAndConditionsSchema>;
