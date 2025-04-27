# **App Name**: VoyageInfo

## Core Features:

- Multi-Step Travel Form: Two-step form for collecting travel and personal data. Form includes validation for all fields, and conditional rendering for insurance options. It handles basic travel information and then proceeds to collect detailed traveler information, emergency contacts, and terms acceptance.
- Dynamic Form Generation: Dynamic generation of traveler forms based on the number of travelers specified in the initial step.
- Data Copy: Copy address, passport, and insurance details from the first traveler to others with a button click. Simplifies data entry for family bookings.

## Style Guidelines:

- Primary color: Use a calming blue (#3498db) for main elements.
- Secondary color: A neutral gray (#ecf0f1) for backgrounds and less important elements.
- Accent: A vibrant orange (#e67e22) to highlight important actions and calls to action.
- Use a clean, card-based layout with clear separation of sections for each traveler.
- Use clear and recognizable icons from Material Design for form elements and actions.

## Original User Request:
# TravelForm Component Documentation

This document provides a detailed description of the TravelForm React component, including its functionality, fields, and data flow.

## Overview

TravelForm is a two-step form application designed for travel booking. It allows users to enter initial travel information and then proceeds to a comprehensive form for collecting detailed traveler information, emergency contacts, and terms acceptance.

## Component Structure and Flow

1. **Initial Form (Step 1)**
   - Collects basic travel information
   - Validates entries
   - Generates a full form based on the number of travelers

2. **Complete Form (Step 2)**
   - Displays travel summary
   - Collects detailed information for each traveler
   - Manages emergency contact details
   - Handles terms and conditions acceptance

## Data Management

The component uses React's `useState` hooks to manage:
- `initialFormData`: Basic travel information
- `formData`: Complete form data including traveler details
- `step`: Current form step (1 or 2)
- `errors`: Validation errors

## Styling

The component uses inline styles defined in a `styles` object, providing a clean and consistent UI with:
- Container layouts
- Paper-like card sections
- Form controls styling
- Responsive grid layouts

## Detailed Field Descriptions

### Initial Form Fields (Step 1)

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `prenom` | text | First name of the main traveler | Required |
| `nom` | text | Last name of the main traveler | Required |
| `referenceVoyage` | text | Booking reference number (pre-filled with example) | Required |
| `nombreVoyageurs` | number | Total number of travelers | Required, minimum 1 |
| `nombreEnfants` | number | Number of children included in the total | Cannot exceed total travelers |
| `dateArrivee` | date | Planned arrival date | Required |
| `dateDepart` | date | Planned departure date | Required |

### Complete Form Fields (Step 2)

#### For Each Traveler

| Field Category | Field | Type | Description | Additional Info |
|---------------|-------|------|-------------|----------------|
| **Basic Info** | `prenom` | text | First name | Required |
| | `nom` | text | Last name | Required |
| | `civIdx` | select | Salutation (1=Mr, 2=Mme) | Required |
| | `dateNaissance` | date | Birth date | Required |
| | `estEnfant` | radio | Adult/Child selection | |
| | `email` | email | Email address | Required |
| | `tel` | tel | Phone number | Required |
| **Address** | `adresse.ligne1` | text | Address line 1 | Required |
| | `adresse.ligne2` | text | Address line 2 | Optional |
| | `adresse.codePostal` | text | Postal code | Required |
| | `adresse.ville` | text | City | Required |
| | `adresse.pays` | text | Country | Required |
| **Passport** | `passeport.numero` | text | Passport number | Required |
| | `passeport.pays` | text | Issuing country | Required |
| | `passeport.dateDelivrance` | date | Issue date | Required |
| | `passeport.dateExpiration` | date | Expiration date | Required |
| | `passeport.visa` | text | Visa number | Optional |
| **Insurance** | `assurance.shantiAnnulation` | checkbox | Cancellation insurance | |
| | `assurance.shantiComplementaire` | checkbox | Complementary insurance | |
| | `assurance.shantiMultirisque` | checkbox | Multi-risk insurance | |
| | `assurance.refused` | checkbox | Insurance refusal | |
| | `assurance.autre.compagnie` | text | Alternative insurance company | For declined insurance |
| | `assurance.autre.contrat` | text | Alternative insurance contract | For declined insurance |
| | `assurance.autre.telephone` | tel | Alternative insurance phone | For declined insurance |
| **Additional** | `remarques` | textarea | Special requests | Optional |
| | `gdprConsent` | checkbox | GDPR data deletion consent | |

#### Emergency Contact

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `urgence.prenom` | text | First name | Required |
| `urgence.nom` | text | Last name | Required |
| `urgence.email` | email | Email address | Required |
| `urgence.telephone` | tel | 24/7 contact number | Required |

#### Terms and Conditions

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `iamNom` | text | Full name signature | Required, auto-filled from first traveler |
| `conditions.cgvAcceptees` | checkbox | T&C acceptance | Required |
| `conditions.contratAccepte` | checkbox | Contract acceptance | Required |

## Key Features

1. **Data Copying Functionality**
   - Button to copy address, passport, and insurance information from the first traveler to others
   - Improves user experience for family bookings

2. **Dynamic Traveler Sections**
   - Automatically generates the correct number of traveler forms based on Step 1 input
   - Pre-fills the first traveler with main traveler information

3. **Conditional Form Fields**
   - Shows/hides insurance details based on selection
   - Displays different options based on traveler type

4. **Validation**
   - Form validation before proceeding to step 2
   - Required field validation throughout
   - Logical validation (e.g., children count cannot exceed total travelers)

5. **Form Navigation**
   - Step indication
   - Back button to modify initial information
   - Submit button that's disabled until terms are accepted

## Data Structure for API Submission

When the form is submitted, the following data structure is created and ready for API submission:

```javascript
{
  // Basic travel information
  nom: "string",
  prenom: "string",
  referenceVoyage: "string",
  nombreVoyageurs: number,
  nombreEnfants: number,
  dateArrivee: "date-string",
  dateDepart: "date-string",
  
  // Array of traveler objects
  voyageurs: [
    {
      id: number,
      prenom: "string",
      nom: "string",
      civIdx: number,
      dateNaissance: "date-string",
      estEnfant: boolean,
      email: "string",
      tel: "string",
      adresse: {
        ligne1: "string",
        ligne2: "string",
        codePostal: "string",
        ville: "string",
        pays: "string"
      },
      passeport: {
        numero: "string",
        pays: "string",
        dateDelivrance: "date-string",
        dateExpiration: "date-string",
        visa: "string"
      },
      assurance: {
        shantiAnnulation: boolean,
        shantiComplementaire: boolean,
        shantiMultirisque: boolean,
        refused: boolean,
        autre: {
          compagnie: "string",
          contrat: "string",
          telephone: "string"
        }
      },
      remarques: "string",
      gdprConsent: boolean
    }
    // Additional travelers...
  ],
  
  // Emergency contact
  urgence: {
    prenom: "string",
    nom: "string",
    email: "string",
    telephone: "string"
  },
  
  // Terms acceptance
  conditions: {
    cgvAcceptees: boolean,
    contratAccepte: boolean
  },
  
  // Signature name
  iamNom: "string"
}
```

## Implementation Notes for Developers

1. **Form State Management:**
   - Consider using a form management library like Formik or React Hook Form for production to better handle complex validation
   - Add form persistence (localStorage or backend sessions) to prevent data loss

2. **API Integration:**
   - Implement actual API calls in the `handleSubmit` function
   - Add loading states and error handling for API responses

3. **UI/UX Improvements:**
   - Add progress indicators for multi-step form
   - Implement auto-save functionality
   - Add form field masking for phone numbers, passport numbers, etc.

4. **Accessibility:**
   - Add ARIA attributes for better screen reader support
   - Implement keyboard navigation between form fields
   - Add more descriptive error messages

5. **Performance:**
   - Consider React.memo for traveler components to optimize re-renders
   - Implement lazy loading for Step 2 if the form is very large

This documentation provides a comprehensive overview of the TravelForm component structure, functionality, and data flow to assist developers in understanding and extending the component.
create this code using react js , mui , zod , typescript
  