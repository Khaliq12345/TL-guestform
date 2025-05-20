
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { TravelFormValues } from '@/lib/form-schemas'; // Import the main form values type

interface SignatureSectionProps {
  form: UseFormReturn<TravelFormValues>; // Use the main form type
}

const SignatureSection: React.FC<SignatureSectionProps> = ({ form }) => {
  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Signature</CardTitle> {/* Already sentence case */}
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="text-sm text-muted-foreground space-y-2 mb-4">
            <p><strong>ACCESSIBILITÉ</strong><br/>
              Nous sommes conscients des besoins spécifiques des personnes à mobilité réduite. Bien que nos voyages ne soient pas de façon systématique accessibles à tous, nous pouvons offrir des possibilités d'adaptation. Nous vous invitions à nous contacter pour en vérifier les détails auprès de nos experts voyages.
            </p>
            <p><strong>TRANSPORT AÉRIEN</strong><br/>
              Merci de prendre connaissance des restrictions imposées pour le transport aérien (produits interdits…) accessibles sur <a href="https://www.ecologie.gouv.fr/articles-reglementes-ou-interdits-en-avion-et-en-helicoptere" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:text-primary/80">https://www.ecologie.gouv.fr/articles-reglementes-ou-interdits-en-avion-et-en-helicoptere</a>
            </p>
            <p><strong>FORMALITÉS/SANTÉ</strong><br/>
              Veuillez prendre connaissance des informations figurant sur le site <a href="https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:text-primary/80">https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs</a> pour les ressortissants français. Pour les autres ressortissants, merci de bien vouloir vous renseigner auprès des autorités compétentes ( site du gouvernement, ambassades...)
            </p>
        </div>
        <p className="text-sm text-muted-foreground">
          Je, soussigné(e) agissant pour moi-même ainsi que pour le compte des autres personnes inscrites ici, certifie avoir pris connaissance des descriptifs détaillés du voyage, des droits du voyageur, des conditions de vente ci-jointes et en particulier des conditions d’annulation/résolution. Je les accepte tous sans réserve et je reconnais également avoir reçu toutes les informations nécessaires pour effectuer le choix de la/des destination(s), notamment celles relatives aux formalités administratives et sanitaires, et celles afférentes à la sécurité du ou des pays. Enfin, j’ai eu accès aux conditions contractuelles des assurances proposées auxquelles j’avais le choix de souscrire ou non.
        </p>
        <FormField
          control={form.control}
          name="iamNom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prénom Nom*</FormLabel> {/* Already sentence case */}
              <FormControl>
                <Input placeholder="Entrez votre nom complet comme signature" {...field} className="border-input focus:border-primary ring-offset-background focus:ring-primary" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
};

export default SignatureSection;
