
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InitialFormData } from '@/lib/form-schemas';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale

interface OrderSummaryCardProps {
  initialFormData: InitialFormData;
}

const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({ initialFormData }) => {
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
    depart_fixe, // Destructure new fields
    prix_total_voyage, // Destructure new fields
  } = initialFormData;

  const formatDateSafe = (date: Date | undefined): string => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
        return 'N/A';
    }
    try {
      return format(date, 'dd/MM/yyyy', { locale: fr });
    } catch (error) {
      console.error("Date formatting error:", error);
      return 'Date Invalide';
    }
  };

  // Format the price
  const formatPrice = (price: number | undefined): string => {
     if (price === undefined || price === null || isNaN(price)) {
       return 'N/A';
     }
     return `${price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}`; // Format as Euro currency
   };


  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Votre voyage : {nom_du_voyage}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 grid gap-2 text-sm">
        <p>
          <strong>Voyageur principal :</strong> {prenom} {nom}
        </p>
        <p>
          <strong>Référence de réservation :</strong> {referenceVoyage}
        </p>
        <p>
          <strong>Email de l'expert voyage :</strong> {emailExpert}
        </p>
        <p>
          <strong>Nombre total de voyageurs :</strong> {nombreVoyageurs}
        </p>
        <p>
          <strong>Dont :</strong> {nombreEnfants || 0} enfant(s)
        </p>
        <p>
          <strong>Date d'arrivée prévue :</strong> {formatDateSafe(dateArrivee)}
        </p>
        <p>
          <strong>Date de départ prévue :</strong> {formatDateSafe(dateDepart)}
        </p>
         <p>
           <strong>Départ fixe :</strong> {depart_fixe ? 'Oui' : 'Non'} {/* Display depart_fixe */}
         </p>
         <p>
           <strong>Prix total du voyage :</strong> {formatPrice(prix_total_voyage)} {/* Display formatted price */}
         </p>
      </CardContent>
    </Card>
  );
};

export default OrderSummaryCard;
