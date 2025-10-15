import { format } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { fr, enUS, de } from "date-fns/locale";
import type { CombinedTravelData, TravelerInfo } from "@/lib/form-schemas";
import type { Locale as LocType } from "../../i18n-config";

const locales: { [key: string]: LocType } = { fr, en: enUS, de };

const escapeHtml = (
  unsafe: string | number | boolean | undefined | null
): string => {
  if (unsafe === undefined || unsafe === null) return "";
  const str = String(unsafe);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const formatBoolean = (value: boolean | undefined | null): string =>
  value ? "Oui" : "Non";

const formatDate = (
  date: Date | string | undefined,
  locale: LocType,
  formatStr = "PPP",
  useUTC = true
): string => {
  if (!date) return "N/A";

  try {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return "Date invalide";

    if (useUTC) {
      // Format in UTC time zone
      return formatInTimeZone(dateObj, "UTC", formatStr, { locale: undefined });
    }

    // Format in local time zone
    return format(dateObj, formatStr, { locale: undefined });
  } catch (e) {
    console.error("Date formatting error:", e);
    return "Date invalide";
  }
};

const formatPriceHtml = (price: number | undefined | null): string => {
  if (price === undefined || price === null || isNaN(price)) {
    return "N/A";
  }
  return `${price.toFixed(2).replace(".", ",")} €`;
};

// Define a specific type for the dictionary slice we need
type HtmlGeneratorDictionary = {
  title: string;
  summaryTitle: string;
  yourTrip: string;
  mainTraveler: string;
  bookingRef: string;
  expertEmail: string;
  totalTravelers: string;
  arrivalDate: string;
  departureDate: string;
  fixedDeparture: string;
  totalPrice: string;
  travelersDetailsTitle: string;
  travelerTitle: string;
  name: string;
  salutation: string;
  dob: string;
  ageCategory: string;
  email: string;
  phone: string;
  gdprConsent: string;
  address: string;
  passport: string;
  passportNumber: string;
  issuingCountry: string;
  issueDate: string;
  expiryDate: string;
  visa: string;
  insurance: string;
  cancellation: string;
  supplemental: string;
  comprehensive: string;
  declined: string;
  alternativeInsuranceDetails: string;
  company: string;
  contract: string;
  remarksAndRequests: string;
  emergencyContactTitle: string;
  termsTitle: string;
  cgvAccepted: string;
  contractAccepted: string;
  signatureTitle: string;
  signedBy: string;
  submissionDate: string;
};

const generateTravelerHtml = (
  traveler: TravelerInfo,
  index: number,
  d: HtmlGeneratorDictionary,
  dateLocale: LocType
): string => `
  <div class="traveler-section">
    <h2>${d.travelerTitle.replace("{index}", (index + 1).toString())}</h2>
    <p><strong>${d.name}</strong> ${escapeHtml(
  traveler.firstName
)} ${escapeHtml(traveler.lastName)}</p>
    <p><strong>${d.salutation}</strong> ${
  traveler.salutation === "1" ? "M." : "Mme."
}</p>
    <p><strong>${d.dob}</strong> ${formatDate(
  traveler.dateOfBirth,
  dateLocale
)}</p>
    <p><strong>${d.ageCategory}</strong> ${
  traveler.ageCategory === "child" ? "Enfant" : "Adulte"
}</p>
    <p><strong>${d.email}</strong> ${escapeHtml(traveler.email)}</p>
    <p><strong>${d.phone}</strong> ${escapeHtml(traveler.phone)}</p>
    <p><strong>${d.gdprConsent}</strong> ${formatBoolean(
  traveler.insurance.gdprConsent
)}</p>

    <h3>${d.address}</h3>
    <p>${escapeHtml(traveler.address.addressLine1)}</p>
    ${
      traveler.address.addressLine2
        ? `<p>${escapeHtml(traveler.address.addressLine2)}</p>`
        : ""
    }
    <p>${escapeHtml(traveler.address.postalCode)} ${escapeHtml(
  traveler.address.city
)}</p>
    <p>${escapeHtml(traveler.address.country)}</p>

    <h3>${d.passport}</h3>
    <p><strong>${d.passportNumber}</strong> ${escapeHtml(
  traveler.passport.number
)}</p>
    <p><strong>${d.issuingCountry}</strong> ${escapeHtml(
  traveler.passport.issuingCountry
)}</p>
    <p><strong>${d.issueDate}</strong> ${formatDate(
  traveler.passport.issueDate,
  dateLocale
)}</p>
    <p><strong>${d.expiryDate}</strong> ${formatDate(
  traveler.passport.expiryDate,
  dateLocale
)}</p>
    ${
      traveler.passport.visa
        ? `<p><strong>${d.visa}</strong> ${escapeHtml(
            traveler.passport.visa
          )}</p>`
        : ""
    }

    <h3>${d.insurance}</h3>
    <p><strong>${d.cancellation}</strong> ${formatBoolean(
  traveler.insurance.cancellation
)}</p>
    <p><strong>${d.supplemental}</strong> ${formatBoolean(
  traveler.insurance.supplemental
)}</p>
    <p><strong>${d.comprehensive}</strong> ${formatBoolean(
  traveler.insurance.comprehensive
)}</p>
    <p><strong>${d.declined}</strong> ${formatBoolean(
  traveler.insurance.declined
)}</p>
    ${
      traveler.insurance.declined && traveler.insurance.alternative
        ? `
      <h4>${d.alternativeInsuranceDetails}</h4>
      <p><strong>${d.company}</strong> ${escapeHtml(
            traveler.insurance.alternative.company
          )}</p>
      <p><strong>${d.contract}</strong> ${escapeHtml(
            traveler.insurance.alternative.policyNumber
          )}</p>
      <p><strong>${d.phone}</strong> ${escapeHtml(
            traveler.insurance.alternative.phone
          )}</p>
    `
        : ""
    }
     ${
       traveler.insurance.remarks
         ? `
        <h4>${d.remarksAndRequests}</h4>
        <p>${escapeHtml(traveler.insurance.remarks)}</p>
     `
         : ""
     }
  </div>
`;

export function generateTravelFormHtml(
  data: CombinedTravelData,
  dictionary: HtmlGeneratorDictionary,
  lang: LocType
): string {
  const dateLocale = locales[lang] || fr;
  const d = dictionary;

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
    <html lang="${lang}">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${d.title}</title>
      <style>${css}</style>
    </head>
    <body>
      <div class="container">
        <div class="logo">
           <img src="https://www.tierra-latina.com/wp-content/uploads/2018/02/Tierra_Latina_Logo_180.png" alt="Tierra Latina Logo" />
        </div>
        <h1>${d.summaryTitle}</h1>

        <div class="section order-summary">
          <h2>${d.yourTrip.replace(
            "{tripName}",
            escapeHtml(data.tripName)
          )}</h2>
          <p><strong>${d.mainTraveler}</strong> ${escapeHtml(
    data.firstName
  )} ${escapeHtml(data.lastName)}</p>
          <p><strong>${d.bookingRef}</strong> ${escapeHtml(
    data.bookingReference
  )}</p>
          <p><strong>${d.expertEmail}</strong> ${escapeHtml(
    data.expertEmail
  )}</p>
          <p><strong>${d.totalTravelers
            .replace("{count}", escapeHtml(data.numberOfTravelers))
            .replace(
              "{childrenCount}",
              escapeHtml(data.numberOfChildren || 0)
            )}</strong></p>
          <p><strong>${d.arrivalDate}</strong> ${formatDate(
    data.arrivalDate,
    dateLocale,
    "dd/MM/yyyy"
  )}</p>
          <p><strong>${d.departureDate}</strong> ${formatDate(
    data.departureDate,
    dateLocale,
    "dd/MM/yyyy"
  )}</p>
           <p><strong>${d.fixedDeparture}</strong> ${formatBoolean(
    data.fixedDeparture
  )}</p>
           <p><strong>${d.totalPrice}</strong> ${formatPriceHtml(
    data.totalTripPrice
  )}</p>
        </div>

        <div class="section travelers">
          <h1>${d.travelersDetailsTitle}</h1>
          ${data.travelers
            .map((traveler, index) =>
              generateTravelerHtml(
                traveler as TravelerInfo,
                index,
                d,
                dateLocale
              )
            )
            .join("")}
        </div>

        <div class="section emergency-contact">
          <h2>${d.emergencyContactTitle}</h2>
          <p><strong>${d.name}</strong> ${escapeHtml(
    data.emergencyContact.firstName
  )} ${escapeHtml(data.emergencyContact.lastName)}</p>
          <p><strong>${d.email}</strong> ${escapeHtml(
    data.emergencyContact.email
  )}</p>
          <p><strong>${d.phone}</strong> ${escapeHtml(
    data.emergencyContact.phone
  )}</p>
        </div>

        <div class="section terms">
          <h2>${d.termsTitle}</h2>
          <p><strong>${d.cgvAccepted}</strong> ${formatBoolean(
    data.conditions.cgvAccepted
  )}</p>
          <p><strong>${d.contractAccepted}</strong> ${formatBoolean(
    data.conditions.contractAccepted
  )}</p>
        </div>

        <div class="signature">
          <p><strong>${d.signedBy}</strong> ${escapeHtml(data.signature)}</p>
          <p><strong>${d.submissionDate}</strong> ${formatDate(
    new Date(),
    dateLocale,
    "PPP p"
  )}</p>
        </div>

      </div>
    </body>
    </html>
  `;
}
