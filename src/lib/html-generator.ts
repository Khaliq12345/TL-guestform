
import { format } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale
import type { CombinedTravelData, TravelerInfo } from '@/lib/form-schemas'; // Use CombinedTravelData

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
const formatBoolean = (value: boolean | undefined | null): string => (value ? 'Oui' : 'Non');

// Helper to format dates, handling potentially invalid dates
const formatDate = (date: Date | string | undefined, formatStr = 'PPP'): string => {
  if (!date) return 'N/A';
  try {
     // If it's already a string (like from JSON), parse it first
     const dateObj = typeof date === 'string' ? new Date(date) : date;
     // Check if the date is valid after parsing
     if (isNaN(dateObj.getTime())) return 'Date invalide';
    return format(dateObj, formatStr, { locale: fr }); // Use French locale
  } catch (e) {
    console.error("Erreur de formatage de date:", e);
    return 'Date invalide';
  }
};

// Format the price for HTML
const formatPriceHtml = (price: number | undefined | null): string => {
   if (price === undefined || price === null || isNaN(price)) {
     return 'N/A';
   }
   // Basic formatting for HTML, you might want more sophisticated client-side formatting if needed
   return `${price.toFixed(2).replace('.', ',')} €`;
 };

const generateTravelerHtml = (traveler: TravelerInfo, index: number): string => `
  <div class="traveler-section">
    <h2>Voyageur ${index + 1}</h2>
    <p><strong>Nom :</strong> ${escapeHtml(traveler.prenom)} ${escapeHtml(traveler.nom)}</p>
    <p><strong>Civilité :</strong> ${traveler.civIdx === '1' ? 'M.' : 'Mme.'}</p>
    <p><strong>Date de naissance :</strong> ${formatDate(traveler.dateNaissance)}</p>
    <p><strong>Catégorie d'âge :</strong> ${traveler.estEnfant === 'child' ? 'Enfant(s)' : 'Adulte'}</p>
    <p><strong>Email :</strong> ${escapeHtml(traveler.email)}</p>
    <p><strong>Téléphone :</strong> ${escapeHtml(traveler.tel)}</p>
    <p><strong>Consentement suppression données RGPD :</strong> ${formatBoolean(traveler.assurance.gdprConsent)}</p>

    <h3>Adresse</h3>
    <p>${escapeHtml(traveler.adresse.ligne1)}</p>
    ${traveler.adresse.ligne2 ? `<p>${escapeHtml(traveler.adresse.ligne2)}</p>` : ''}
    <p>${escapeHtml(traveler.adresse.codePostal)} ${escapeHtml(traveler.adresse.ville)}</p>
    <p>${escapeHtml(traveler.adresse.pays)}</p>

    <h3>Passeport</h3>
    <p><strong>Numéro :</strong> ${escapeHtml(traveler.passeport.numero)}</p>
    <p><strong>Pays émetteur :</strong> ${escapeHtml(traveler.passeport.pays)}</p>
    <p><strong>Date de délivrance :</strong> ${formatDate(traveler.passeport.dateDelivrance)}</p>
    <p><strong>Date d'expiration :</strong> ${formatDate(traveler.passeport.dateExpiration)}</p>
    ${traveler.passeport.visa ? `<p><strong>Visa :</strong> ${escapeHtml(traveler.passeport.visa)}</p>` : ''}

    <h3>Assurance</h3>
    <p><strong>Annulation :</strong> ${formatBoolean(traveler.assurance.shantiAnnulation)}</p>
    <p><strong>Complémentaire :</strong> ${formatBoolean(traveler.assurance.shantiComplementaire)}</p>
    <p><strong>Multirisque :</strong> ${formatBoolean(traveler.assurance.shantiMultirisque)}</p>
    <p><strong>Assurance proposée refusée :</strong> ${formatBoolean(traveler.assurance.refused)}</p>
    ${traveler.assurance.refused && traveler.assurance.autre ? `
      <h4>Détails assurance alternative</h4>
      <p><strong>Compagnie :</strong> ${escapeHtml(traveler.assurance.autre.compagnie)}</p>
      <p><strong>Contrat :</strong> ${escapeHtml(traveler.assurance.autre.contrat)}</p>
      <p><strong>Téléphone :</strong> ${escapeHtml(traveler.assurance.autre.telephone)}</p>
    ` : ''}
     ${traveler.assurance.remarques ? `
        <h4>Remarques et demandes particulières</h4>
        <p>${escapeHtml(traveler.assurance.remarques)}</p>
     ` : ''}
  </div>
`;


/**
 * Generates an HTML string representation of the travel form data.
 * @param data The combined travel form data.
 * @returns An HTML string suitable for display or PDF generation.
 */
export function generateTravelFormHtml(data: CombinedTravelData): string {
  // Basic CSS for structure and readability
  const css = `
    body { font-family: sans-serif; line-height: 1.6; padding: 20px; color: #333; }
    .container { max-width: 800px; margin: 0 auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; background-color: #fff; }
    h1, h2, h3, h4 { color: #333; margin-bottom: 0.5em; }
    h1 { border-bottom: 2px solid #eee; padding-bottom: 10px; margin-bottom: 20px; font-size: 1.8em; }
    h2 { border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 30px; font-size: 1.4em; }
    h3 { margin-top: 20px; color: #555; font-size: 1.2em; }
    h4 { margin-top: 15px; color: #666; font-style: italic; font-size: 1.1em; }
    p { margin: 8px 0; font-size: 0.95em; }
    strong { font-weight: bold; color: #000; }
    .section { margin-bottom: 30px; padding: 15px; background-color: #f9f9f9; border: 1px solid #eee; border-radius: 5px; }
    .traveler-section { border: 1px solid #e0e0e0; padding: 15px; margin-bottom: 20px; border-radius: 5px; background-color: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .signature { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-style: italic; font-size: 0.9em; }
    .logo { text-align: center; margin-bottom: 20px; }
    .logo img { max-width: 150px; height: auto; }
  `;

  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Confirmation de réservation de voyage</title>
      <style>${css}</style>
    </head>
    <body>
      <div class="container">
        <div class="logo">
           <img src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png" alt="Shanti Travel Logo" />
        </div>
        <h1>Récapitulatif de la réservation</h1>

        <div class="section order-summary">
          <h2>Votre voyage</h2>
          <p><strong>Voyageur principal :</strong> ${escapeHtml(data.prenom)} ${escapeHtml(data.nom)}</p>
          <p><strong>Référence de réservation :</strong> ${escapeHtml(data.referenceVoyage)}</p>
          <p><strong>Email de l'expert voyage :</strong> ${escapeHtml(data.emailExpert)}</p>
          <p><strong>Nombre total de voyageurs :</strong> ${escapeHtml(data.nombreVoyageurs)} (dont ${escapeHtml(data.nombreEnfants || 0)} enfant(s))</p>
          <p><strong>Date d'arrivée :</strong> ${formatDate(data.dateArrivee, 'dd/MM/yyyy')}</p>
          <p><strong>Date de départ :</strong> ${formatDate(data.dateDepart, 'dd/MM/yyyy')}</p>
           <p><strong>Départ fixe :</strong> ${formatBoolean(data.depart_fixe)}</p> {/* Added depart_fixe */}
           <p><strong>Prix total du voyage :</strong> ${formatPriceHtml(data.prix_total_voyage)}</p> {/* Added prix_total_voyage */}
        </div>

        <div class="section travelers">
          <h1>Détails des voyageurs</h1>
          ${data.travelers.map((traveler, index) => generateTravelerHtml(traveler, index)).join('')}
        </div>

        <div class="section emergency-contact">
          <h2>Contact d'urgence</h2>
          <p><strong>Nom :</strong> ${escapeHtml(data.urgence.prenom)} ${escapeHtml(data.urgence.nom)}</p>
          <p><strong>Email :</strong> ${escapeHtml(data.urgence.email)}</p>
          <p><strong>Téléphone :</strong> ${escapeHtml(data.urgence.telephone)}</p>
        </div>

        <div class="section terms">
          <h2>Acceptation des termes et conditions</h2>
          <p><strong>Conditions générales acceptées :</strong> ${formatBoolean(data.conditions.cgvAcceptees)}</p>
          <p><strong>Contrat accepté :</strong> ${formatBoolean(data.conditions.contratAccepte)}</p>
        </div>

        <div class="signature">
          <p><strong>Signé par :</strong> ${escapeHtml(data.iamNom)}</p>
          <p><strong>Date de soumission :</strong> ${formatDate(new Date(), 'PPP p')}</p>
        </div>

      </div>
    </body>
    </html>
  `;
}
