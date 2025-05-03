
'use client';

import React, { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Eye, EyeOff } from 'lucide-react'; // Import icons
import BasicInfoFields from './form-fields/BasicInfoFields';
import AddressFields from './form-fields/AddressFields';
import PassportFields from './form-fields/PassportFields';
import InsuranceFields from './form-fields/InsuranceFields';
import type { TravelFormValues, AddressInfo, PassportInfo, InsuranceInfo } from '@/lib/form-schemas'; // Import the main form values type
import { useToast } from "@/hooks/use-toast"; // Import useToast
import { cn } from '@/lib/utils';

interface TravelerInfoSectionProps {
  index: number;
  form: UseFormReturn<TravelFormValues>; // Use the main form type
  numberOfTravelers: number;
}

const TravelerInfoSection: React.FC<TravelerInfoSectionProps> = ({ index, form, numberOfTravelers }) => {
  const [showAddress, setShowAddress] = useState(index === 0); // Show first traveler's address by default
  const [showPassport, setShowPassport] = useState(index === 0); // Show first traveler's passport by default
  const [showInsurance, setShowInsurance] = useState(index === 0); // Show first traveler's insurance by default
  const { toast } = useToast(); // Initialize toast

  const toggleSectionVisibility = (section: 'adresse' | 'passeport' | 'assurance') => {
    switch (section) {
      case 'adresse':
        setShowAddress(!showAddress);
        break;
      case 'passeport':
        setShowPassport(!showPassport);
        break;
      case 'assurance':
        setShowInsurance(!showInsurance);
        break;
    }
  };

  const copyData = (section: 'adresse' | 'passeport' | 'assurance') => {
     if (index === 0) return; // Cannot copy from self

     const sourceData = form.getValues(`travelers.0.${section}`);
     const sectionName = section === 'adresse' ? 'l\'adresse' : section === 'passeport' ? 'passeport' : 'l\'assurance';

     if (sourceData) {
         // Deep clone source data to avoid potential reference issues
         let clonedData = JSON.parse(JSON.stringify(sourceData));

         // If copying passport, ensure dates are Date objects
         if (section === 'passeport') {
            const passportData = clonedData as PassportInfo; // Type assertion
             // Convert string dates back to Date objects if they were stringified
             if (typeof passportData.dateDelivrance === 'string') {
                 passportData.dateDelivrance = new Date(passportData.dateDelivrance);
             }
             if (typeof passportData.dateExpiration === 'string') {
                passportData.dateExpiration = new Date(passportData.dateExpiration);
             }
             clonedData = passportData; // Update clonedData with corrected types
         }

         form.setValue(`travelers.${index}.${section}`, clonedData as any, { shouldValidate: true, shouldDirty: true }); // Use 'any' for type safety with conditional conversion
         toast({
             title: "Données copiées", // Updated to sentence case
             description: `Les informations de ${sectionName} du voyageur 1 ont été copiées pour le voyageur ${index + 1}.`,
         });
     } else {
         toast({
            title: "Erreur de copie", // Updated to sentence case
            description: `Impossible de trouver les données source pour ${sectionName}. Assurez-vous que le voyageur 1 a rempli cette section.`,
            variant: "destructive",
          });
         console.error(`Source data for travelers.0.${section} not found or is empty.`);
     }
   };


  return (
    <Card key={index} className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Voyageur {index + 1}</CardTitle>
        <CardDescription>
          Entrez les détails pour le voyageur {index + 1}. {index === 0 ? '(Voyageur principal)' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 grid gap-6">
        {/* Basic Info */}
        <BasicInfoFields form={form} index={index} />

        {/* Address Section Toggle & Fields */}
        <div className="space-y-4 border-t pt-4 mt-4">
           <div className="flex justify-between items-center flex-wrap gap-2"> {/* Added flex-wrap and gap */}
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleSectionVisibility('adresse')}
                className={cn(
                    "flex items-center gap-2 text-primary hover:bg-primary/10 hover:text-primary"
                )}
                aria-expanded={showAddress} // Add aria-expanded
                aria-controls={`address-fields-${index}`} // Add aria-controls
             >
              {showAddress ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showAddress ? 'Masquer l\'adresse' : 'Afficher l\'adresse'}
            </Button>
             {index > 0 && numberOfTravelers > 1 && (
               <Button type="button" variant="secondary" size="sm" onClick={() => copyData('adresse')} className="flex items-center gap-2">
                 <Copy className="h-4 w-4" />
                 Copier l'adresse du voyageur 1
               </Button>
             )}
           </div>
           {showAddress && <div id={`address-fields-${index}`}><AddressFields form={form} index={index} /></div>}
        </div>

        {/* Passport Section Toggle & Fields */}
        <div className="space-y-4 border-t pt-4">
           <div className="flex justify-between items-center flex-wrap gap-2"> {/* Added flex-wrap and gap */}
             <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleSectionVisibility('passeport')}
                className={cn(
                    "flex items-center gap-2 text-primary hover:bg-primary/10 hover:text-primary"
                 )}
                 aria-expanded={showPassport} // Add aria-expanded
                 aria-controls={`passport-fields-${index}`} // Add aria-controls
              >
               {showPassport ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
               {showPassport ? 'Masquer le passeport' : 'Afficher le passeport'}
             </Button>
             {index > 0 && numberOfTravelers > 1 && (
                <Button type="button" variant="secondary" size="sm" onClick={() => copyData('passeport')} className="flex items-center gap-2">
                  <Copy className="h-4 w-4" />
                  Copier le passeport du voyageur 1
                </Button>
              )}
           </div>
           {showPassport && <div id={`passport-fields-${index}`}><PassportFields form={form} index={index} /></div>}
        </div>

        {/* Insurance Section Toggle & Fields */}
        <div className="space-y-4 border-t pt-4">
           <div className="flex justify-between items-center flex-wrap gap-2"> {/* Added flex-wrap and gap */}
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleSectionVisibility('assurance')}
                 className={cn(
                    "flex items-center gap-2 text-primary hover:bg-primary/10 hover:text-primary"
                 )}
                 aria-expanded={showInsurance} // Add aria-expanded
                 aria-controls={`insurance-fields-${index}`} // Add aria-controls
              >
              {showInsurance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showInsurance ? 'Masquer l\'assurance' : 'Afficher l\'assurance'}
            </Button>
             {index > 0 && numberOfTravelers > 1 && (
               <Button type="button" variant="secondary" size="sm" onClick={() => copyData('assurance')} className="flex items-center gap-2">
                 <Copy className="h-4 w-4" />
                 Copier l'assurance du voyageur 1
               </Button>
             )}
           </div>
           {showInsurance && <div id={`insurance-fields-${index}`}><InsuranceFields form={form} index={index} /></div>}
        </div>
      </CardContent>
    </Card>
  );
};

export default TravelerInfoSection;
