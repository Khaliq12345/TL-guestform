'use client';

import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Eye, EyeOff } from 'lucide-react'; // Import icons
import BasicInfoFields from './form-fields/BasicInfoFields';
import AddressFields from './form-fields/AddressFields';
import PassportFields from './form-fields/PassportFields';
import InsuranceFields from './form-fields/InsuranceFields';
import { TravelFormValues, TravelerInfo } from '@/lib/form-schemas'; // Import the main form values type

interface TravelerInfoSectionProps {
  index: number;
  form: UseFormReturn<TravelFormValues>; // Use the main form type
  numberOfTravelers: number;
}

const TravelerInfoSection: React.FC<TravelerInfoSectionProps> = ({ index, form, numberOfTravelers }) => {
  const [showAddress, setShowAddress] = useState(index === 0); // Show first traveler's address by default
  const [showPassport, setShowPassport] = useState(index === 0); // Show first traveler's passport by default
  const [showInsurance, setShowInsurance] = useState(index === 0); // Show first traveler's insurance by default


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
     if (index === 0) return; // Cannot copy from self

     const sourceData = form.getValues(`travelers.0.${section}`);
     if (sourceData) {
        form.setValue(`travelers.${index}.${section}`, sourceData as any, { shouldValidate: true, shouldDirty: true });
     }
   };


  return (
    <Card key={index} className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Traveler {index + 1}</CardTitle>
        <CardDescription>
          Enter details for traveler {index + 1}. {index === 0 ? '(Lead Booker)' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 grid gap-6">
        {/* Basic Info */}
        <BasicInfoFields form={form} index={index} />

        {/* Address Section Toggle & Fields */}
        <div className="space-y-4 border-t pt-4 mt-4">
           <div className="flex justify-between items-center">
            <Button type="button" variant="ghost" size="sm" onClick={() => toggleSectionVisibility('address')} className="flex items-center gap-2 text-primary hover:text-primary/80">
              {showAddress ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showAddress ? 'Hide Address' : 'Show Address'}
            </Button>
             {index > 0 && numberOfTravelers > 1 && (
               <Button type="button" variant="secondary" size="sm" onClick={() => copyData('address')} className="flex items-center gap-2">
                 <Copy className="h-4 w-4" />
                 Copy Address from Traveler 1
               </Button>
             )}
           </div>
           {showAddress && <AddressFields form={form} index={index} />}
        </div>

        {/* Passport Section Toggle & Fields */}
        <div className="space-y-4 border-t pt-4">
           <div className="flex justify-between items-center">
             <Button type="button" variant="ghost" size="sm" onClick={() => toggleSectionVisibility('passport')} className="flex items-center gap-2 text-primary hover:text-primary/80">
               {showPassport ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
               {showPassport ? 'Hide Passport' : 'Show Passport'}
             </Button>
             {index > 0 && numberOfTravelers > 1 && (
                <Button type="button" variant="secondary" size="sm" onClick={() => copyData('passport')} className="flex items-center gap-2">
                  <Copy className="h-4 w-4" />
                  Copy Passport from Traveler 1
                </Button>
              )}
           </div>
           {showPassport && <PassportFields form={form} index={index} />}
        </div>

        {/* Insurance Section Toggle & Fields */}
        <div className="space-y-4 border-t pt-4">
           <div className="flex justify-between items-center">
            <Button type="button" variant="ghost" size="sm" onClick={() => toggleSectionVisibility('insurance')} className="flex items-center gap-2 text-primary hover:text-primary/80">
              {showInsurance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showInsurance ? 'Hide Insurance' : 'Show Insurance'}
            </Button>
             {index > 0 && numberOfTravelers > 1 && (
               <Button type="button" variant="secondary" size="sm" onClick={() => copyData('insurance')} className="flex items-center gap-2">
                 <Copy className="h-4 w-4" />
                 Copy Insurance from Traveler 1
               </Button>
             )}
           </div>
           {showInsurance && <InsuranceFields form={form} index={index} />}
        </div>
      </CardContent>
    </Card>
  );
};

export default TravelerInfoSection;
