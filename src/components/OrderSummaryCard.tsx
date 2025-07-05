
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InitialFormData } from '@/lib/form-schemas';
import { format } from 'date-fns';
import { fr, enUS, de } from 'date-fns/locale';
import { useParams } from 'next/navigation';
import { Dictionary } from '@/lib/get-dictionary';

interface OrderSummaryCardProps {
  initialFormData: InitialFormData;
  dictionary: Dictionary['orderSummary'];
}

const locales: { [key: string]: Locale } = { fr, en: enUS, de };

const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({ initialFormData, dictionary: d }) => {
  const params = useParams();
  const lang = params.lang as string;
  const dateLocale = locales[lang] || fr;

  const {
    prenom,
    nom,
    referenceVoyage,
    nom_du_voyage,
    emailExpert,
    nombreVoyageurs,
    nombreEnfants,
    dateArrivee,
    dateDepart,
    depart_fixe,
    prix_total_voyage,
  } = initialFormData;

  const formatDateSafe = (date: Date | undefined): string => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
        return 'N/A';
    }
    try {
      return format(date, 'dd/MM/yyyy', { locale: dateLocale });
    } catch (error) {
      console.error("Date formatting error:", error);
      return 'Date Invalide';
    }
  };

  const formatPrice = (price: number | undefined): string => {
     if (price === undefined || price === null || isNaN(price)) {
       return 'N/A';
     }
     return `${price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}`;
   };

  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">{d.title.replace('{tripName}', nom_du_voyage)}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 grid gap-2 text-sm">
        <p>
          <strong>{d.mainTraveler}</strong> {prenom} {nom}
        </p>
        <p>
          <strong>{d.bookingRef}</strong> {referenceVoyage}
        </p>
        <p>
          <strong>{d.expertEmail}</strong> {emailExpert}
        </p>
        <p>
          <strong>{d.totalTravelers}</strong> {nombreVoyageurs}
        </p>
        <p>
          <strong>{d.including}</strong> {nombreEnfants || 0} {d.children}
        </p>
        <p>
          <strong>{d.arrivalDate}</strong> {formatDateSafe(dateArrivee)}
        </p>
        <p>
          <strong>{d.departureDate}</strong> {formatDateSafe(dateDepart)}
        </p>
         <p>
           <strong>{d.fixedDeparture}</strong> {depart_fixe ? d.yes : d.no}
         </p>
         <p>
           <strong>{d.totalPrice}</strong> {formatPrice(prix_total_voyage)}
         </p>
      </CardContent>
    </Card>
  );
};

export default OrderSummaryCard;
