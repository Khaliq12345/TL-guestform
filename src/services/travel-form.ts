
import type { InitialFormData as InitialFormDataType } from '@/lib/form-schemas';
import type { TravelFormValues } from '@/lib/form-schemas';

// Re-exporting the type from form-schemas for potential external use if needed
export type InitialFormData = InitialFormDataType;
export type TravelFormData = TravelFormValues;

// Define the structure of the payload sent to the webhook
interface WebhookPayload {
  formData: TravelFormData & InitialFormData;
  htmlContent: string;
}

/**
 * Sends the collected data and generated HTML to a webhook.
 * @param payload The data payload including form data and HTML content.
 * @returns A promise that resolves with the webhook response.
 */
async function sendToWebhook(payload: WebhookPayload): Promise<any> {
  // TODO: Replace with your actual webhook URL. Consider storing it in environment variables.
  const webhookUrl = process.env.NEXT_PUBLIC_WEBHOOK_URL || 'YOUR_WEBHOOK_URL_HERE'; // Replace or use env var

  if (webhookUrl === 'YOUR_WEBHOOK_URL_HERE') {
     console.warn('Webhook URL is not configured. Please set NEXT_PUBLIC_WEBHOOK_URL environment variable or replace the placeholder.');
     // Simulate success if no URL is provided for testing purposes
     return Promise.resolve({
         success: true,
         message: 'Webhook submission skipped (URL not configured).',
     });
  }

  console.log(`Sending data to webhook: ${webhookUrl}`);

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
       let errorBody = 'Could not read error response body.';
       try {
         errorBody = await response.text();
       } catch (e) {
         console.error('Error reading error response body:', e);
       }
      throw new Error(`Webhook error: ${response.status} ${response.statusText}. Body: ${errorBody}`);
    }

    // Assuming the webhook returns JSON on success
    const result = await response.json();
    console.log('Webhook Response:', result);
    return result; // Return the successful webhook response

  } catch (error) {
    console.error('Failed to send data to webhook:', error);
    // Return an error structure or re-throw the error
    return Promise.reject({
      success: false,
      message: 'Failed to send data to webhook. Please try again later.',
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
  console.log('Submitting complete travel form data via webhook...');

  // Simulate network delay if needed for testing
  // await new Promise(resolve => setTimeout(resolve, 1500));

  return sendToWebhook(payload);
}
