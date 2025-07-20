
import * as z from 'zod';

// Note: The direct import of the validation dictionary type has been removed to prevent
// server-only module errors in client components. The generator functions now
// expect a validation object of a compatible structure.
type SchemaGenerator<T> = (d: any) => T;

export const generateInitialFormSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  firstName: z.string().min(2, { message: d.firstNameMin }),
  lastName: z.string().min(2, { message: d.lastNameMin }),
  bookingReference: z.string().min(3, { message: d.bookingReferenceMin }),
  tripName: z.string().min(2, { message: d.tripNameMin }),
  expertEmail: z.string().email({ message: d.invalidEmail }),
  numberOfTravelers: z.preprocess(
    (val) => (val === '' ? undefined : Number(val)),
    z.number({ invalid_type_error: d.mustBeNumber }).int().min(1, { message: d.travelersMin })
  ),
  numberOfChildren: z.preprocess(
    (val) => (val === '' ? 0 : Number(val)),
    z.number({ invalid_type_error: d.mustBeNumber }).int().min(0, { message: d.childrenMin })
  ),
  arrivalDate: z.date({
    required_error: d.arrivalDateRequired,
    invalid_type_error: d.invalidDate,
  }),
  departureDate: z.date({
    required_error: d.departureDateRequired,
    invalid_type_error: d.invalidDate,
  }),
  fixedDeparture: z.boolean().default(false),
  totalTripPrice: z.preprocess(
    (val) => (val === '' ? undefined : Number(val)),
    z.number({ required_error: d.totalPriceRequired, invalid_type_error: d.mustBeNumber }).min(0, {
      message: d.priceNegative,
    })
  ),
}).refine((data) => data.departureDate >= data.arrivalDate, {
  message: d.departureBeforeArrival,
  path: ['departureDate'],
}).refine((data) => (data.numberOfChildren === undefined || data.numberOfTravelers === undefined) || data.numberOfChildren < data.numberOfTravelers, {
  message: d.childrenLessThanTravelers,
  path: ["numberOfChildren"],
});

export const addressSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  addressLine1: z.string().min(2, { message: d.address1Min }),
  addressLine2: z.string().optional(),
  postalCode: z.string().optional(),
  city: z.string().min(2, { message: d.cityMin }),
  country: z.string().min(2, { message: d.countryMin }),
});

export const passportSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  number: z.string().min(5, { message: d.passportNumberMin }),
  issuingCountry: z.string().min(2, { message: d.issuingCountryMin }),
  issueDate: z.date({ required_error: d.issueDateRequired }),
  expiryDate: z.date({ required_error: d.expiryDateRequired }),
  visa: z.string().optional(),
}).refine((data) => {
  const issueDate = data.issueDate instanceof Date && !isNaN(data.issueDate.getTime()) ? data.issueDate : null;
  const expiryDate = data.expiryDate instanceof Date && !isNaN(data.expiryDate.getTime()) ? data.expiryDate : null;
  if (!issueDate || !expiryDate) {
    return true;
  }
  return expiryDate > issueDate;
}, {
  message: d.expiryAfterIssue,
  path: ['expiryDate'],
});

export const otherInsuranceSchema = z.object({
  company: z.string().optional(),
  policyNumber: z.string().optional(),
  phone: z.string().optional(),
});

export const insuranceSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  cancellation: z.boolean().default(false),
  supplemental: z.boolean().default(false),
  comprehensive: z.boolean().default(false),
  declined: z.boolean().default(false),
  alternative: otherInsuranceSchema.optional(),
  remarks: z.string().optional(),
  gdprConsent: z.boolean().default(false).refine(val => val === true, { message: d.gdprRequired }),
}).refine(data => {
  if (data.declined) {
    return data.alternative?.company && data.alternative.company.trim() !== '' &&
           data.alternative?.policyNumber && data.alternative.policyNumber.trim() !== '' &&
           data.alternative?.phone && data.alternative.phone.trim() !== '';
  }
  return true;
}, {
  message: d.alternativeInsuranceRequired,
  path: ["alternative"],
});

export const travelerSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  firstName: z.string().min(2, { message: d.firstNameMin }),
  lastName: z.string().min(2, { message: d.lastNameMin }),
  salutation: z.string().refine(value => /^[12]$/.test(value), { message: d.salutationRequired }),
  dateOfBirth: z.date({ required_error: d.dobRequired }),
  ageCategory: z.enum(['adult', 'child']),
  email: z.string().email({ message: d.invalidEmail }),
  phone: z.string().min(10, { message: d.phoneMin }),
  address: addressSchema(d),
  passport: passportSchema(d),
  insurance: insuranceSchema(d),
});

export const emergencyContactSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  firstName: z.string().min(2, { message: d.firstNameMin }),
  lastName: z.string().min(2, { message: d.lastNameMin }),
  email: z.string().email({ message: d.invalidEmail }),
  phone: z.string().min(10, { message: d.phoneMin }),
});

export const termsAndConditionsSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  cgvAccepted: z.boolean().default(false).refine(val => val === true, { message: d.cgvRequired }),
  contractAccepted: z.boolean().default(false).refine(val => val === true, { message: d.contractRequired }),
});

export const generateTravelFormSchema: SchemaGenerator<z.ZodObject<any>> = (d) => z.object({
  travelers: z.array(travelerSchema(d)).min(1, { message: d.oneTravelerRequired }),
  emergencyContact: emergencyContactSchema(d),
  conditions: termsAndConditionsSchema(d),
  signature: z.string().min(2, { message: d.signatureMin }),
});

// Infer types from a single schema invocation to avoid repetition
const dummyValidation = {
    firstNameMin: "", lastNameMin: "", bookingReferenceMin: "", tripNameMin: "", invalidEmail: "", mustBeNumber: "", travelersMin: "",
    childrenMin: "", arrivalDateRequired: "", departureDateRequired: "", invalidDate: "", totalPriceRequired: "", priceNegative: "",
    departureBeforeArrival: "", childrenLessThanTravelers: "", address1Min: "", cityMin: "", countryMin: "", passportNumberMin: "",
    issuingCountryMin: "", issueDateRequired: "", expiryDateRequired: "", expiryAfterIssue: "", gdprRequired: "",
    alternativeInsuranceRequired: "", salutationRequired: "", dobRequired: "", phoneMin: "", cgvRequired: "", contractRequired: "",
    oneTravelerRequired: "", signatureMin: ""
};

const initialFormSchemaForType = generateInitialFormSchema(dummyValidation);
const travelFormSchemaForType = generateTravelFormSchema(dummyValidation);
const travelerSchemaForType = travelerSchema(dummyValidation);
const addressSchemaForType = addressSchema(dummyValidation);
const passportSchemaForType = passportSchema(dummyValidation);
const insuranceSchemaForType = insuranceSchema(dummyValidation);
const emergencyContactSchemaForType = emergencyContactSchema(dummyValidation);
const termsAndConditionsSchemaForType = termsAndConditionsSchema(dummyValidation);

export type InitialFormData = z.infer<typeof initialFormSchemaForType>;
export type TravelFormValues = z.infer<typeof travelFormSchemaForType>;
export type TravelerInfo = z.infer<typeof travelerSchemaForType>;
export type AddressInfo = z.infer<typeof addressSchemaForType>;
export type PassportInfo = z.infer<typeof passportSchemaForType>;
export type InsuranceInfo = z.infer<typeof insuranceSchemaForType>;
export type EmergencyContactInfo = z.infer<typeof emergencyContactSchemaForType>;
export type TermsAndConditionsInfo = z.infer<typeof termsAndConditionsSchemaForType>;

export type CombinedTravelData = TravelFormValues & InitialFormData & {
    travelers: Array<Omit<TravelerInfo, 'passport' | 'dateOfBirth' | 'address' | 'insurance'> & {
        dateOfBirth?: Date | string;
        address: AddressInfo;
        passport: Omit<PassportInfo, 'issueDate' | 'expiryDate'> & {
            issueDate?: Date | string;
            expiryDate?: Date | string;
        };
        insurance: Omit<InsuranceInfo, 'alternative'> & {
            alternative?: {
                company?: string | null;
                policyNumber?: string | null;
                phone?: string | null;
            }
        };
    }>;
    arrivalDate?: Date | string;
    departureDate?: Date | string;
};
