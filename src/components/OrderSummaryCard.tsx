"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InitialFormData } from "@/lib/form-schemas";
import { format } from "date-fns";
import { fr, enUS, de } from "date-fns/locale";
import { useParams } from "next/navigation";
import { useDictionary } from "@/context/DictionaryProvider";
import { formatInTimeZone } from "date-fns-tz";

interface OrderSummaryCardProps {
  initialFormData: InitialFormData;
}

const locales: { [key: string]: Locale } = { fr, en: enUS, de };

const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({
  initialFormData,
}) => {
  const params = useParams();
  const lang = params.lang as string;
  const dateLocale = locales[lang] || fr;
  const { orderSummary: d } = useDictionary();

  const {
    firstName,
    lastName,
    bookingReference,
    tripName,
    expertEmail,
    numberOfTravelers,
    numberOfChildren,
    arrivalDate,
    departureDate,
    fixedDeparture,
    totalTripPrice,
  } = initialFormData;

  const formatDateSafe = (date: Date | undefined): string => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return "N/A";
    }
    try {
      return formatInTimeZone(date, "UTC", "dd/MM/yyyy", {
        locale: dateLocale,
      });
    } catch (error) {
      console.error("Date formatting error:", error);
      return "Date Invalide";
    }
  };

  const formatPrice = (price: number | undefined): string => {
    if (price === undefined || price === null || isNaN(price)) {
      return "N/A";
    }
    return `${price.toLocaleString("fr-FR", {
      style: "currency",
      currency: "EUR",
    })}`;
  };

  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">
          {d.title.replace("{tripName}", tripName)}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 grid gap-2 text-sm">
        <p>
          <strong>{d.mainTraveler}</strong> {firstName} {lastName}
        </p>
        <p>
          <strong>{d.bookingRef}</strong> {bookingReference}
        </p>
        <p>
          <strong>{d.expertEmail}</strong> {expertEmail}
        </p>
        <p>
          <strong>{d.totalTravelers}</strong> {numberOfTravelers}
        </p>
        <p>
          <strong>{d.including}</strong> {numberOfChildren || 0} {d.children}
        </p>
        <p>
          <strong>{d.arrivalDate}</strong> {formatDateSafe(arrivalDate)}
        </p>
        <p>
          <strong>{d.departureDate}</strong> {formatDateSafe(departureDate)}
        </p>
        <p>
          <strong>{d.fixedDeparture}</strong> {fixedDeparture ? d.yes : d.no}
        </p>
        <p>
          <strong>{d.totalPrice}</strong> {formatPrice(totalTripPrice)}
        </p>
      </CardContent>
    </Card>
  );
};

export default OrderSummaryCard;
