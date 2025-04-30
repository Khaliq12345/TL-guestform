
import { format } from 'date-fns';
import type { TravelFormData, InitialFormData, TravelerInfo } from '@/lib/form-schemas';

// Helper function to safely escape HTML characters
const escapeHtml = (unsafe: string | number | boolean | undefined | null): string => {
  if (unsafe === undefined || unsafe === null) return '';
  const str = String(unsafe);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Helper to format boolean values
const formatBoolean = (value: boolean | undefined): string => (value ? 'Yes' : 'No');

// Helper to format dates, handling potentially invalid dates
const formatDate = (date: Date | string | undefined, formatStr = 'PPP'): string => {
  if (!date) return 'N/A';
  try {
     // If it's already a string (like from JSON), parse it first
     const dateObj = typeof date === 'string' ? new Date(date) : date;
     // Check if the date is valid after parsing
     if (isNaN(dateObj.getTime())) return 'Invalid Date';
    return format(dateObj, formatStr);
  } catch (e) {
    console.error("Error formatting date:", e);
    return 'Invalid Date';
  }
};

const generateTravelerHtml = (traveler: TravelerInfo, index: number): string => `
  <div class="traveler-section">
    <h2>Traveler ${index + 1} ${index === 0 ? '(Lead Booker)' : ''}</h2>
    <p><strong>Name:</strong> ${escapeHtml(traveler.prenom)} ${escapeHtml(traveler.nom)}</p>
    <p><strong>Salutation:</strong> ${traveler.civIdx === '1' ? 'Mr.' : 'Mrs.'}</p>
    <p><strong>Birth Date:</strong> ${formatDate(traveler.dateNaissance)}</p>
    <p><strong>Age Category:</strong> ${traveler.estEnfant === 'child' ? 'Child' : 'Adult'}</p>
    <p><strong>Email:</strong> ${escapeHtml(traveler.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(traveler.tel)}</p>
    <p><strong>GDPR Consent:</strong> ${formatBoolean(traveler.gdprConsent)}</p>

    <h3>Address</h3>
    <p>${escapeHtml(traveler.adresse.ligne1)}</p>
    ${traveler.adresse.ligne2 ? `<p>${escapeHtml(traveler.adresse.ligne2)}</p>` : ''}
    <p>${escapeHtml(traveler.adresse.codePostal)} ${escapeHtml(traveler.adresse.ville)}</p>
    <p>${escapeHtml(traveler.adresse.pays)}</p>

    <h3>Passport</h3>
    <p><strong>Number:</strong> ${escapeHtml(traveler.passeport.numero)}</p>
    <p><strong>Issuing Country:</strong> ${escapeHtml(traveler.passeport.pays)}</p>
    <p><strong>Issue Date:</strong> ${formatDate(traveler.passeport.dateDelivrance)}</p>
    <p><strong>Expiration Date:</strong> ${formatDate(traveler.passeport.dateExpiration)}</p>
    ${traveler.passeport.visa ? `<p><strong>Visa:</strong> ${escapeHtml(traveler.passeport.visa)}</p>` : ''}

    <h3>Insurance</h3>
    <p><strong>Cancellation:</strong> ${formatBoolean(traveler.assurance.shantiAnnulation)}</p>
    <p><strong>Complementary:</strong> ${formatBoolean(traveler.assurance.shantiComplementaire)}</p>
    <p><strong>Multi-risk:</strong> ${formatBoolean(traveler.assurance.shantiMultirisque)}</p>
    <p><strong>Refused Provided Insurance:</strong> ${formatBoolean(traveler.assurance.refused)}</p>
    ${traveler.assurance.refused && traveler.assurance.autre ? `
      <h4>Alternative Insurance Details</h4>
      <p><strong>Company:</strong> ${escapeHtml(traveler.assurance.autre.compagnie)}</p>
      <p><strong>Contract:</strong> ${escapeHtml(traveler.assurance.autre.contrat)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(traveler.assurance.autre.telephone)}</p>
    ` : ''}
     ${traveler.assurance.remarques ? `
        <h4>Remarks and Special Requests</h4>
        <p>${escapeHtml(traveler.assurance.remarques)}</p>
     ` : ''}
  </div>
`;

/**
 * Generates an HTML string representation of the travel form data.
 * @param data The combined travel form data.
 * @returns An HTML string suitable for display or PDF generation.
 */
export function generateTravelFormHtml(data: TravelFormData & InitialFormData): string {
  // Basic CSS for structure and readability
  const css = `
    body { font-family: sans-serif; line-height: 1.6; padding: 20px; }
    .container { max-width: 800px; margin: 0 auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; }
    h1, h2, h3, h4 { color: #333; margin-bottom: 0.5em; }
    h1 { border-bottom: 2px solid #eee; padding-bottom: 10px; margin-bottom: 20px; }
    h2 { border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 30px; }
    h3 { margin-top: 20px; color: #555; }
    h4 { margin-top: 15px; color: #666; font-style: italic; }
    p { margin: 5px 0; }
    strong { font-weight: bold; }
    .section { margin-bottom: 30px; padding: 15px; background-color: #f9f9f9; border-radius: 5px; }
    .traveler-section { border: 1px solid #ddd; padding: 15px; margin-bottom: 20px; border-radius: 5px; background-color: #fff; }
    .signature { margin-top: 30px; font-style: italic; }
  `;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Travel Booking Confirmation</title>
      <style>${css}</style>
    </head>
    <body>
      <div class="container">
        <h1>Travel Booking Summary</h1>

        <div class="section order-summary">
          <h2>Order Summary</h2>
          <p><strong>Lead Booker:</strong> ${escapeHtml(data.prenom)} ${escapeHtml(data.nom)}</p>
          <p><strong>Booking Reference:</strong> ${escapeHtml(data.referenceVoyage)}</p>
          <p><strong>Total Travelers:</strong> ${escapeHtml(data.nombreVoyageurs)} (including ${escapeHtml(data.nombreEnfants || 0)} children)</p>
          <p><strong>Arrival Date:</strong> ${formatDate(data.dateArrivee)}</p>
          <p><strong>Departure Date:</strong> ${formatDate(data.dateDepart)}</p>
        </div>

        <div class="section travelers">
          <h1>Traveler Details</h1>
          ${data.travelers.map((traveler, index) => generateTravelerHtml(traveler, index)).join('')}
        </div>

        <div class="section emergency-contact">
          <h2>Emergency Contact</h2>
          <p><strong>Name:</strong> ${escapeHtml(data.urgence.prenom)} ${escapeHtml(data.urgence.nom)}</p>
          <p><strong>Email:</strong> ${escapeHtml(data.urgence.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(data.urgence.telephone)}</p>
        </div>

        <div class="section terms">
          <h2>Terms and Conditions Acceptance</h2>
          <p><strong>General Terms Accepted:</strong> ${formatBoolean(data.conditions.cgvAcceptees)}</p>
          <p><strong>Contract Accepted:</strong> ${formatBoolean(data.conditions.contratAccepte)}</p>
        </div>

        <div class="signature">
          <p><strong>Signed By:</strong> ${escapeHtml(data.iamNom)}</p>
          <p><strong>Submission Date:</strong> ${formatDate(new Date(), 'PPP p')}</p>
        </div>

      </div>
    </body>
    </html>
  `;
}
