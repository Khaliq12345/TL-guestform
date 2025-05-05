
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
    emailExpert, // Destructure emailExpert
    nombreVoyageurs,
    nombreEnfants,
    dateArrivee,
    dateDepart,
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


  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Votre voyage</CardTitle> {/* Updated title */}
      </CardHeader>
      <CardContent className="p-6 grid gap-2 text-sm">
        <p>
          <strong>Voyageur principal :</strong> {prenom} {nom}
        </p>
        <p>
          <strong>Référence de réservation :</strong> {referenceVoyage}
        </p>
        <p>
          <strong>Email de l'expert voyage :</strong> {emailExpert} {/* Display emailExpert */}
        </p>
        <p>
          <strong>Nombre total de voyageurs :</strong> {nombreVoyageurs} {/* Updated label */}
        </p>
        <p>
          <strong>Dont :</strong> {nombreEnfants || 0} enfant(s) {/* Changed enfants to enfant(s) */}
        </p>
        <p>
          <strong>Date d'arrivée prévue :</strong> {formatDateSafe(dateArrivee)}
        </p>
        <p>
          <strong>Date de départ prévue :</strong> {formatDateSafe(dateDepart)}
        </p>
      </CardContent>
    </Card>
  );
};

export default OrderSummaryCard;

