
import React from 'react';
import { InitialFormData } from '@/services/travel-form';

interface TravelFormProps {
  initialFormData: InitialFormData;
}

const TravelForm: React.FC<TravelFormProps> = ({ initialFormData }) => {
  return (
    <div>
      <h2>Complete Travel Form</h2>
      <p>Initial Data: {JSON.stringify(initialFormData)}</p>
      {/* Add detailed form fields here */}
    </div>
  );
};

export default TravelForm;

