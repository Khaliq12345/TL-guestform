
'use client';

import React, { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Eye, EyeOff } from 'lucide-react';
import BasicInfoFields from './form-fields/BasicInfoFields';
import AddressFields from './form-fields/AddressFields';
import PassportFields from './form-fields/PassportFields';
import InsuranceFields from './form-fields/InsuranceFields';
import type { TravelFormValues, AddressInfo, PassportInfo, InsuranceInfo } from '@/lib/form-schemas';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Dictionary } from '@/lib/get-dictionary';

interface TravelerInfoSectionProps {
  index: number;
  form: UseFormReturn<TravelFormValues>;
  numberOfTravelers: number;
  dictionary: Dictionary;
}

const TravelerInfoSection: React.FC<TravelerInfoSectionProps> = ({ index, form, numberOfTravelers, dictionary }) => {
  const [showAddress, setShowAddress] = useState(index === 0);
  const [showPassport, setShowPassport] = useState(index === 0);
  const [showInsurance, setShowInsurance] = useState(index === 0);
  const { toast } = useToast();
  
  const d = dictionary.travelerInfoSection;

  const toggleSectionVisibility = (section: 'address' | 'passport' | 'insurance') => {
    switch (section) {
      case 'address':
        setShowAddress(!showAddress);
        break;
      case 'passport':
        setShowPassport(!showPassport);
        break;
      case 'insurance':
        setShowInsurance(!showInsurance);
        break;
    }
  };

  const copyData = (section: 'address' | 'passport' | 'insurance') => {
     if (index === 0) return;

     const sourceData = form.getValues(`travelers.0.${section}`);
     const sectionName = section;

     if (sourceData) {
         let clonedData = JSON.parse(JSON.stringify(sourceData));

         if (section === 'passport') {
            const passportData = clonedData as PassportInfo;
             if (typeof passportData.issueDate === 'string') {
                 passportData.issueDate = new Date(passportData.issueDate);
             }
             if (typeof passportData.expiryDate === 'string') {
                passportData.expiryDate = new Date(passportData.expiryDate);
             }
             clonedData = passportData;
         }

         form.setValue(`travelers.${index}.${section}`, clonedData as any, { shouldValidate: true, shouldDirty: true });
         toast({
             title: d.copySuccessTitle,
             description: d.copySuccessDescription.replace('{section}', sectionName).replace('{index}', (index + 1).toString()),
         });
     } else {
         toast({
            title: d.copyErrorTitle,
            description: d.copyErrorDescription.replace('{section}', sectionName),
            variant: "destructive",
          });
         console.error(`Source data for travelers.0.${section} not found or is empty.`);
     }
   };

  return (
    <Card key={index} className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">{d.title.replace('{index}', (index + 1).toString())}</CardTitle>
        <CardDescription>
          {d.description.replace('{index}', (index + 1).toString())}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 grid gap-6">
        <BasicInfoFields form={form} index={index} dictionary={dictionary.basicInfoFields} />

        <div className="space-y-4 border-t pt-4 mt-4">
           <div className="flex justify-between items-center flex-wrap gap-2">
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleSectionVisibility('address')}
                className={cn(
                    "flex items-center gap-2 text-primary hover:bg-primary/10 hover:text-primary"
                )}
                aria-expanded={showAddress}
                aria-controls={`address-fields-${index}`}
             >
              {showAddress ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showAddress ? d.hideAddress : d.showAddress}
            </Button>
             {index > 0 && numberOfTravelers > 1 && (
               <Button type="button" variant="secondary" size="sm" onClick={() => copyData('address')} className="flex items-center gap-2">
                 <Copy className="h-4 w-4" />
                 {d.copyAddress}
               </Button>
             )}
           </div>
           {showAddress && <div id={`address-fields-${index}`}><AddressFields form={form} index={index} dictionary={dictionary.addressFields} /></div>}
        </div>

        <div className="space-y-4 border-t pt-4">
           <div className="flex justify-between items-center flex-wrap gap-2">
             <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleSectionVisibility('passport')}
                className={cn(
                    "flex items-center gap-2 text-primary hover:bg-primary/10 hover:text-primary"
                 )}
                 aria-expanded={showPassport}
                 aria-controls={`passport-fields-${index}`}
              >
               {showPassport ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
               {showPassport ? d.hidePassport : d.showPassport}
             </Button>
           </div>
           {showPassport && <div id={`passport-fields-${index}`}><PassportFields form={form} index={index} dictionary={dictionary.passportFields} /></div>}
        </div>

        <div className="space-y-4 border-t pt-4">
           <div className="flex justify-between items-center flex-wrap gap-2">
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleSectionVisibility('insurance')}
                 className={cn(
                    "flex items-center gap-2 text-primary hover:bg-primary/10 hover:text-primary"
                 )}
                 aria-expanded={showInsurance}
                 aria-controls={`insurance-fields-${index}`}
              >
              {showInsurance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showInsurance ? d.hideInsurance : d.showInsurance}
            </Button>
             {index > 0 && numberOfTravelers > 1 && (
               <Button type="button" variant="secondary" size="sm" onClick={() => copyData('insurance')} className="flex items-center gap-2">
                 <Copy className="h-4 w-4" />
                 {d.copyInsurance}
               </Button>
             )}
           </div>
           {showInsurance && <div id={`insurance-fields-${index}`}><InsuranceFields form={form} index={index} dictionary={dictionary.insuranceFields} /></div>}
        </div>
      </CardContent>
    </Card>
  );
};

export default TravelerInfoSection;
