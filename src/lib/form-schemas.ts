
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
  nombreVoyageurs: z.number().min(1, {
    message: 'Number of travelers must be at least 1.',
  }),
  nombreEnfants: z.number().min(0, {
    message: 'Number of children must be at least 0.',
  }),
  dateArrivee: z.date({
    required_error: 'Please select an arrival date.',
  }),
  dateDepart: z.date({
    required_error: 'Please select a departure date.',
  }),
});

export type InitialFormData = z.infer<typeof initialFormSchema>;
