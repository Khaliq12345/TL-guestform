
import type { InitialFormData as InitialFormDataType, FullTravelFormData } from '@/lib/form-schemas';

// Re-exporting the types for potential external use if needed
export type InitialFormData = InitialFormDataType;
export type TravelFormData = FullTravelFormData; // Use the combined type

// Define the structure of the payload sent to the webhook
interface WebhookPayload {
  formData: TravelFormData; // Use the combined type here
  htmlContent: string;
}

/**
 * Sends the collected data and generated HTML to a webhook.
 * @param payload The data payload including form data and HTML content.
 * @returns A promise that resolves with the webhook response.
 */
async function sendToWebhook(payload: WebhookPayload): Promise<any> {
  console.log(payload.htmlContent,"==")
  // TODO: Replace with your actual webhook URL. Consider storing it in environment variables.
  const webhookUrl = process.env.NEXT_PUBLIC_WEBHOOK_URL || 'YOUR_WEBHOOK_URL_HERE'; // Replace or use env var

  if (webhookUrl === 'YOUR_WEBHOOK_URL_HERE') {
     console.warn('URL du Webhook non configurée. Veuillez définir la variable d\'environnement NEXT_PUBLIC_WEBHOOK_URL ou remplacer le placeholder.');
     // Simulate success if no URL is provided for testing purposes
     return Promise.resolve({
         success: true,
         message: 'Soumission au Webhook ignorée (URL non configurée).',
     });
  }

  console.log(`Envoi des données au webhook : ${webhookUrl}`);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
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
 * @param payload The webhook payload containing form data and generated HTML.
 * @returns A promise that resolves with the webhook response.
 */
export async function submitTravelForm(payload: WebhookPayload): Promise<any> {
  console.log('Soumission des données complètes du formulaire de voyage via webhook...');

  // Simulate network delay if needed for testing
  // await new Promise(resolve => setTimeout(resolve, 1500));

  return sendToWebhook(payload);
}
