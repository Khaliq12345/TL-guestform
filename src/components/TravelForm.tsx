"use client";

import React, { useState, useEffect } from "react";
import { useForm, FormProvider, FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateTravelFormSchema } from "@/lib/form-schemas";
import type {
  InitialFormData,
  TravelFormValues,
  TravelerInfo,
  CombinedTravelData as CombinedTravelDataType,
  EmergencyContactInfo,
  TermsAndConditionsInfo,
} from "@/lib/form-schemas";
import TravelerInfoSection from "./TravelerInfoSection";
import EmergencyContactSection from "./EmergencyContactSection";
import TermsAndConditionsSection from "./TermsAndConditionsSection";
import SignatureSection from "./SignatureSection";
import OrderSummaryCard from "@/components/OrderSummaryCard";
import { submitTravelForm } from "@/services/travel-form";
import { saveTravelFormData } from "@/services/supabaseService";
import { generateTravelFormHtml } from "@/lib/html-generator";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle, AlertCircle, Save } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isValid } from "date-fns";
import { useDictionary } from "@/context/DictionaryProvider";
import { Locale } from "../../i18n-config";

interface TravelFormProps {
  initialDataId: string;
  initialFormData: InitialFormData;
  draftData: Partial<TravelFormValues> | null;
  onGoBack: () => void;
  lang: Locale;
}

interface InternalPayload {
  formData: CombinedTravelDataType;
  htmlContent: string;
}

interface WebhookServicePayload {
  html: string;
  mailGuest: string;
  mailExpert: string;
  tripId: string;
}

const TravelForm: React.FC<TravelFormProps> = ({
  initialDataId,
  initialFormData,
  draftData,
  onGoBack,
  lang,
}) => {
  const { numberOfTravelers, numberOfChildren, expertEmail } = initialFormData;
  const { toast } = useToast();
  const router = useRouter();
  const dictionary = useDictionary();

  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [internalPayload, setInternalPayload] =
    useState<InternalPayload | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const d = dictionary.travelForm;
  const v = dictionary.validation;
  const travelFormSchema = generateTravelFormSchema(v);

  const getValidDate = (date: any): Date | undefined => {
    if (date instanceof Date && isValid(date)) {
      return date;
    }
    if (typeof date === "string") {
      try {
        const parsed = new Date(date);
        if (isValid(parsed)) {
          return parsed;
        }
      } catch {}
    }
    if (typeof date === "number") {
      try {
        const parsed = new Date(date);
        if (isValid(parsed)) {
          return parsed;
        }
      } catch {}
    }
    return undefined;
  };

  const defaultTraveler: Omit<TravelerInfo, "id"> = {
    firstName: "",
    lastName: "",
    salutation: "1",
    dateOfBirth: undefined,
    ageCategory: "adult",
    email: "",
    phone: "",
    address: {
      addressLine1: "",
      addressLine2: "",
      postalCode: "",
      city: "",
      country: "",
    },
    passport: {
      number: "",
      issuingCountry: "",
      issueDate: undefined,
      expiryDate: undefined,
      visa: "",
    },
    insurance: {
      cancellation: false,
      supplemental: false,
      comprehensive: false,
      declined: false,
      alternative: {
        company: "",
        policyNumber: "",
        phone: "",
      },
      remarks: "",
      gdprConsent: false,
    },
  };

  const numAdults = numberOfTravelers - (numberOfChildren || 0);

  const generateDefaultValues = (): TravelFormValues => {
    const defaultTravelers = Array.from(
      { length: numberOfTravelers },
      (_, index) => {
        const isAdult = index < numAdults;
        const draftTraveler = draftData?.travelers?.[index];

        const travelerData = {
          ...defaultTraveler,
          firstName:
            index === 0 && !draftTraveler
              ? initialFormData.firstName || ""
              : "",
          lastName:
            index === 0 && !draftTraveler ? initialFormData.lastName || "" : "",
          ageCategory: isAdult ? "adult" : "child",
          ...draftTraveler,
          dateOfBirth: getValidDate(draftTraveler?.dateOfBirth),
          passport: {
            ...defaultTraveler.passport,
            ...draftTraveler?.passport,
            issueDate: getValidDate(draftTraveler?.passport?.issueDate),
            expiryDate: getValidDate(draftTraveler?.passport?.expiryDate),
          },
        };

        return travelerData;
      }
    );

    return {
      travelers: defaultTravelers,
      emergencyContact: draftData?.emergencyContact || {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      },
      conditions: draftData?.conditions || {
        cgvAccepted: false,
        contractAccepted: false,
      },
      signature:
        draftData?.signature ||
        `${initialFormData.firstName || ""} ${initialFormData.lastName || ""}`,
    };
  };

  const form = useForm<TravelFormValues>({
    resolver: zodResolver(travelFormSchema),
    defaultValues: generateDefaultValues(),
    mode: "onChange",
  });

  useEffect(() => {
    form.reset(generateDefaultValues());
  }, [draftData, initialFormData, numberOfTravelers]);

  const combineAllData = (values: TravelFormValues): CombinedTravelDataType => {
    return {
      ...initialFormData,
      ...values,
      arrivalDate: getValidDate(initialFormData.arrivalDate),
      departureDate: getValidDate(initialFormData.departureDate),
      travelers: values.travelers.map((traveler) => ({
        ...traveler,
        dateOfBirth: getValidDate(traveler.dateOfBirth),
        passport: {
          ...traveler.passport,
          issueDate: getValidDate(traveler.passport.issueDate),
          expiryDate: getValidDate(traveler.passport.expiryDate),
        },
        insurance: {
          ...traveler.insurance,
        },
      })),
    };
  };

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    const values = form.getValues();
    const submissionData = combineAllData(values);
    console.log(submissionData, "submissionData");
    try {
      const result = await saveTravelFormData(
        submissionData,
        initialDataId,
        "inProgress"
      );
      if (result && result.tripId) {
        toast({
          title: d.draftSavedTitle,
          description: d.draftSavedDescription,
          variant: "default",
        });
      } else {
        throw new Error(d.draftSaveError);
      }
    } catch (error: any) {
      console.error("Error saving draft:", error);
      toast({
        title: d.errorTitle,
        description: error.message || d.draftSaveError,
        variant: "destructive",
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleValidSubmit = async (values: TravelFormValues) => {
    console.log("Form submitted for preview:", values);
    const submissionData = combineAllData(values);
    const generatedHtml = generateTravelFormHtml(
      submissionData,
      dictionary.htmlGenerator,
      lang
    );
    console.log("HTML generated for preview");

    const payload: InternalPayload = {
      formData: submissionData,
      htmlContent: generatedHtml,
    };

    setInternalPayload(payload);
    setPreviewHtml(generatedHtml);
    setShowPreview(true);
    setSubmissionStatus("idle");
  };

  const handleInvalidSubmit = (errors: FieldErrors<TravelFormValues>) => {
    console.error("Validation errors detected:", errors);
    let messages: string[] = [];

    function extractMessages(obj: any, path: string = ""): void {
      if (!obj) return;

      if (Array.isArray(obj) && path === "travelers") {
        obj.forEach((item, index) => {
          if (item && typeof item === "object") {
            extractMessages(item, `${path}.${index}`);
          }
        });
        return;
      }

      if (obj.message && typeof obj.message === "string") {
        let readablePath = path;
        const travelerMatch = path.match(/^travelers\.(\d+)/);
        if (travelerMatch?.[1]) {
          const travelerIndexString = travelerMatch[1];
          const travelerIndex = parseInt(travelerIndexString, 10);
          if (!isNaN(travelerIndex)) {
            readablePath = readablePath.replace(
              /^travelers\.(\d+)/,
              `Voyageur ${travelerIndex + 1}`
            );
          } else {
            console.warn(
              `Invalid traveler index parsed: ${travelerIndexString}`
            );
            readablePath = readablePath.replace(
              /^travelers\.(\d+)/,
              `Voyageur (Index Invalide: ${travelerMatch[1]})`
            );
          }
        }
        readablePath = readablePath
          .replace(/\.emergencyContact\./g, " > Contact Urgence > ")
          .replace(/\.conditions\./g, " > Conditions > ")
          .replace(/\.address\./g, " > Adresse > ")
          .replace(/\.passport\./g, " > Passeport > ")
          .replace(/\.insurance\.alternative\./g, " > Assurance > Autre > ")
          .replace(/\.insurance\./g, " > Assurance > ")
          .replace(/\.alternative$/g, " > Autre Assurance")
          .replace(/\./g, " > ");

        messages.push(`${readablePath}: ${obj.message}`);
        return;
      }

      if (typeof obj === "object" && obj !== null) {
        Object.keys(obj).forEach((key) => {
          if (
            key === "ref" ||
            key === "type" ||
            typeof obj[key] !== "object" ||
            obj[key] === null
          )
            return;
          const newPath = path ? `${path}.${key}` : key;
          extractMessages(obj[key], newPath);
        });
      }
    }

    extractMessages(errors);

    if (messages.length === 0) {
      console.warn(
        "handleInvalidSubmit called but no error messages extracted.",
        errors
      );
      messages.push(
        "Des erreurs de validation sont présentes. Veuillez vérifier le formulaire."
      );
    }

    toast({
      title: d.toastErrorTitle,
      description: (
        <ul className="list-disc pl-5 mt-2 max-h-60 overflow-y-auto">
          {messages.slice(0, 15).map((msg, i) => (
            <li key={i}>{msg}</li>
          ))}
          {messages.length > 15 && (
            <li>et {messages.length - 15} autres erreurs...</li>
          )}
        </ul>
      ),
      variant: "destructive",
      duration: 15000,
    });
  };

  const handleConfirmSubmit = async () => {
    if (!internalPayload || !expertEmail || !initialDataId) {
      toast({
        title: "Internal Error",
        description: "Cannot find data to submit, expert email, or initial ID.",
        variant: "destructive",
      });
      setSubmissionStatus("error");
      return;
    }

    setSubmissionStatus("submitting");

    const mailGuest = internalPayload.formData.travelers[0]?.email;
    if (!mailGuest) {
      toast({
        title: "Error",
        description: "Cannot find the main traveler's email.",
        variant: "destructive",
      });
      setSubmissionStatus("error");
      return;
    }

    try {
      console.log(
        "Calling saveTravelFormData with ID:",
        initialDataId,
        "and data:",
        internalPayload.formData
      );
      const saveResult = await saveTravelFormData(
        internalPayload.formData,
        initialDataId,
        "completed"
      );

      if (!saveResult || !saveResult.tripId) {
        throw new Error("Failed to save detailed data in Supabase.");
      }
      console.log(
        "Data saved successfully in Supabase, trip ID:",
        saveResult.tripId
      );

      const webhookPayload: WebhookServicePayload = {
        html: internalPayload.htmlContent,
        mailGuest: mailGuest,
        mailExpert: expertEmail,
        tripId: saveResult.tripId,
      };

      console.log("Sending data to webhook:", webhookPayload);
      const webhookResult = await submitTravelForm(webhookPayload);
      console.log("Webhook response:", webhookResult);

      setSubmissionStatus("success");
      toast({
        title: d.successTitle,
        description: webhookResult.message || d.successDescription,
        variant: "default",
        duration: 5000,
      });
      setShowPreview(false);
    } catch (error: any) {
      console.error("Submission Error (Supabase or Webhook):", error);
      setSubmissionStatus("error");
      toast({
        title: d.errorTitle,
        description: error.message || d.errorDescription,
        variant: "destructive",
        duration: 10000,
      });
    }
  };

  if (submissionStatus === "success") {
    return (
      <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
        <CardHeader>
          <CardTitle className="text-foreground text-center">
            {d.successTitle}
          </CardTitle>
          <CardDescription className="text-center">
            {d.successDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-10">
          <CheckCircle className="h-16 w-16 text-green-500" />
          <p className="text-center">{d.successThanks}</p>
        </CardContent>
      </Card>
    );
  }

  if (submissionStatus === "error") {
    return (
      <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
        <CardHeader>
          <CardTitle className="text-foreground text-center text-destructive">
            {d.errorTitle}
          </CardTitle>
          <CardDescription className="text-center">
            {d.errorDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-10">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erreur</AlertTitle>
            <AlertDescription>{d.errorSupport}</AlertDescription>
          </Alert>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowPreview(false);
                setSubmissionStatus("idle");
              }}
            >
              {d.backToEdit}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
      <CardHeader>
        <CardTitle className="text-foreground">
          {showPreview ? d.previewTitle : d.formTitle}
        </CardTitle>
        {!showPreview && (
          <CardDescription>
            {d.importantNotice.split("\n").map((line, i) => (
              <React.Fragment key={i}>
                {line}
                <br />
              </React.Fragment>
            ))}
          </CardDescription>
        )}
        {showPreview && <CardDescription>{d.previewNotice}</CardDescription>}
      </CardHeader>
      <CardContent className="grid gap-6">
        {showPreview && previewHtml ? (
          <div className="space-y-6">
            <div
              className="border rounded-md p-4 bg-muted/10 overflow-auto max-h-[60vh]"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-border gap-4 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setShowPreview(false)}
                disabled={submissionStatus === "submitting"}
              >
                {d.backToEdit}
              </Button>
              <Button
                onClick={handleConfirmSubmit}
                disabled={submissionStatus === "submitting"}
                variant="default"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {submissionStatus === "submitting" ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {d.submitting}
                  </>
                ) : (
                  d.confirmAndSubmit
                )}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <OrderSummaryCard initialFormData={initialFormData} />

            <FormProvider {...form}>
              <form
                onSubmit={form.handleSubmit(
                  handleValidSubmit,
                  handleInvalidSubmit
                )}
                className="grid gap-6"
              >
                {Array.from({ length: numberOfTravelers }).map((_, index) => (
                  <TravelerInfoSection
                    key={index}
                    index={index}
                    form={form}
                    numberOfTravelers={numberOfTravelers}
                  />
                ))}

                <EmergencyContactSection form={form} />

                <SignatureSection form={form} />

                <TermsAndConditionsSection form={form} />

                <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-border gap-4">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleSaveDraft}
                    disabled={isSavingDraft}
                  >
                    {isSavingDraft ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {d.savingDraft}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {d.saveDraft}
                      </>
                    )}
                  </Button>
                  <Button
                    type="submit"
                    variant="default"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={form.formState.isSubmitting || isSavingDraft}
                  >
                    {form.formState.isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {d.processing}
                      </>
                    ) : (
                      d.previewAndSubmit
                    )}
                  </Button>
                </div>
              </form>
            </FormProvider>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default TravelForm;
