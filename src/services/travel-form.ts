
import type { InitialFormData as InitialFormDataType, CombinedTravelData as FullTravelFormData } from '@/lib/form-schemas';

// Re-exporting the types for potential external use if needed
export type InitialFormData = InitialFormDataType;
export type TravelFormData = FullTravelFormData; // Use the combined type

// Define the structure of the payload expected by the webhook
interface WebhookServicePayload {
  html: string; // The generated HTML content
  mailGuest: string; // Email of the main traveler
  mailExpert: string; // Email of the travel expert
  tripId: string; // Added tripId
}

/**
 * Sends the collected data and generated HTML to a webhook.
 * @param payload The data payload including HTML, guest email, expert email, and tripId.
 * @returns A promise that resolves with the webhook response.
 */
async function sendToWebhook(payload: WebhookServicePayload): Promise<any> {
  console.log("HTML envoyé : ", payload.html.substring(0, 200) + "..."); // Log truncated HTML for brevity
  console.log("Mail invité :", payload.mailGuest);
  console.log("Mail expert :", payload.mailExpert);
  console.log("Trip ID :", payload.tripId); // Log tripId

  // TODO: Replace with your actual webhook URL. Consider storing it in environment variables.
  const webhookUrl = process.env.NEXT_PUBLIC_WEBHOOK_URL || 'https://shanti.app.n8n.cloud/webhook/formguest'; // Use provided webhook URL

  if (!webhookUrl || webhookUrl === 'YOUR_WEBHOOK_URL_HERE') {
     console.warn('URL du Webhook non configurée. Veuillez définir la variable d\'environnement NEXT_PUBLIC_WEBHOOK_URL ou remplacer le placeholder.');
     // Simulate success if no URL is provided for testing purposes
     // return Promise.resolve({
     //     success: true,
     //     message: 'Soumission au Webhook ignorée (URL non configurée).',
     // });
     // Instead of simulating success, throw an error if URL is missing in production scenarios
      return Promise.reject({
         success: false,
         message: 'URL du Webhook non configurée.',
      });
  }


  console.log(`Envoi des données au webhook : ${webhookUrl}`);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({...payload,provider:"tierralatina"}), // Send the structured payload
    });


    if (!response.ok) {
      // Attempt to read the error response body for more details
       let errorBody = 'Impossible de lire le corps de la réponse d\'erreur.';
       try {
         errorBody = await response.text();
       } catch (e) {
         console.error('Erreur lors de la lecture du corps de la réponse d\'erreur :', e);
       }
      throw new Error(`Erreur Webhook : ${response.status} ${response.statusText}. Corps : ${errorBody}`);
    }

    // Assuming the webhook returns JSON on success
    const result = await response.json();
    console.log('Réponse du Webhook :', result);
    return result; // Return the successful webhook response

  } catch (error) {
    console.error('Échec de l\'envoi des données au webhook :', error);
    // Return an error structure or re-throw the error
    return Promise.reject({
      success: false,
      message: 'Échec de l\'envoi des données au webhook. Veuillez réessayer plus tard.',
      error: error instanceof Error ? error.message : String(error),
    });
  }
}


/**
 * Orchestrates the form submission process: generating HTML and sending data to the webhook.
 * @param payload The webhook payload containing HTML, guest email, expert email, and tripId.
 * @returns A promise that resolves with the webhook response.
 */
export async function submitTravelForm(payload: WebhookServicePayload): Promise<any> {
  console.log('Soumission des données complètes du formulaire de voyage via webhook...');

  // Simulate network delay if needed for testing
  // await new Promise(resolve => setTimeout(resolve, 1500));

  return sendToWebhook(payload);
}

