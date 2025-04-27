
/**
 * Represents the data structure for API submission of the travel form.
 */
export interface TravelFormData {
  nom: string;
  prenom: string;
  referenceVoyage: string;
  nombreVoyageurs: number;
  nombreEnfants: number;
  dateArrivee: string;
  dateDepart: string;
  voyageurs: Traveler[];
  urgence: EmergencyContact;
  conditions: TermsAndConditions;
  iamNom: string;
}

/**
 * Represents a traveler's information.
 */
export interface Traveler {
  id: number;
  prenom: string;
  nom: string;
  civIdx: number;
  dateNaissance: string;
  estEnfant: boolean;
  email: string;
  tel: string;
  adresse: Address;
  passeport: Passport;
  assurance: Insurance;
  remarques: string;
  gdprConsent: boolean;
}

/**
 * Represents an address.
 */
export interface Address {
  ligne1: string;
  ligne2: string;
  codePostal: string;
  ville: string;
  pays: string;
}

/**
 * Represents passport information.
 */
export interface Passport {
  numero: string;
  pays: string;
  dateDelivrance: string;
  dateExpiration: string;
  visa: string;
}

/**
 * Represents insurance information.
 */
export interface Insurance {
  shantiAnnulation: boolean;
  shantiComplementaire: boolean;
  shantiMultirisque: boolean;
  refused: boolean;
  autre: OtherInsurance;
}

/**
 * Represents alternative insurance details.
 */
export interface OtherInsurance {
  compagnie: string;
  contrat: string;
  telephone: string;
}

/**
 * Represents emergency contact information.
 */
export interface EmergencyContact {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
}

/**
 * Represents terms and conditions acceptance.
 */
export interface TermsAndConditions {
  cgvAcceptees: boolean;
  contratAccepte: boolean;
}

/**
 * Represents basic travel information from the initial form.
 */
export interface InitialFormData {
  prenom: string;
  nom: string;
  referenceVoyage: string;
  nombreVoyageurs: number;
  nombreEnfants: number;
  dateArrivee?: Date;
  dateDepart?: Date;
}

/**
 * Submits the travel form data to an external API.
 * @param data The travel form data to submit.
 * @returns A promise that resolves with the API response.
 */
export async function submitTravelForm(data: TravelFormData): Promise<any> {
  // TODO: Implement this by calling an API.
  console.log('Submitting travel form data:', data);

  // Stubbed data for testing purposes.
  return Promise.resolve({
    success: true,
    message: 'Travel form submitted successfully!',
  });
}
