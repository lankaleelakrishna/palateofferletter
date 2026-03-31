import React, { useState } from 'react';
import { OfferLetter, type OfferData } from './OfferLetter';
import { SalaryCalculator, type SalaryComponentData } from './SalaryCalculator';
import { DetailsForm } from './DetailsForm';
// @ts-ignore
import html2pdf from 'html2pdf.js';

function App() {
  const [formData, setFormData] = useState<OfferData>({
    date: 'March 20, 2026',
    candidateName: 'John Doe',
    address: '123 Main St\nAnytown, ST 12345',
    role: 'Software Engineer',
    jobLocation: 'Hyderabad, Telangana, India',
    joinDate: 'April 1, 2026',
    joinTime: '10:00 AM IST',
    offerExpiryDate: 'March 25, 2026',
    ctc: 440000,
    basic: 154000,
    hra: 77000,
    conveyance: 66000,
    special: 143000,
    pf: 18480,
    pt: 2400,
    probationStart: 'April 1, 2026',
    probationEnd: 'July 1, 2026',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'ctc' ? Number(value) : value
    }));
  };

  const handleCtcChange = (newCtc: number) => {
    const basic = newCtc * 0.35;
    const hra = basic * 0.5;
    const conveyance = newCtc * 0.15;
    const special = newCtc - (basic + hra + conveyance);
    const pf = basic * 0.12;
    setFormData(prev => ({ 
      ...prev, 
      ctc: newCtc, basic, hra, conveyance, special, pf 
    }));
  };

  const handleComponentChange = (id: string, field: 'name' | 'annual' | 'type', value: string | number) => {
    if (['basic', 'hra', 'conveyance', 'special', 'pf'].includes(id)) {
      if (field === 'annual') {
        setFormData(prev => ({ ...prev, [id]: Number(value) }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        customComponents: (prev.customComponents || []).map(c => 
          c.id === id ? { ...c, [field]: value } : c
        )
      }));
    }
  };

  const handleAddComponent = () => {
    setFormData(prev => ({
      ...prev,
      customComponents: [
        ...(prev.customComponents || []),
        { id: `custom_${Date.now()}`, name: 'New Component', type: 'EARNING', annual: 0 }
      ]
    }));
  };

  const handleRemoveComponent = (id: string) => {
    setFormData(prev => ({
      ...prev,
      customComponents: (prev.customComponents || []).filter(c => c.id !== id)
    }));
  };

  const salaryComponents: SalaryComponentData[] = [
    { id: 'basic', name: 'Basic', type: 'EARNING', annual: formData.basic },
    { id: 'hra', name: 'House Rent Allowance', type: 'EARNING', annual: formData.hra },
    { id: 'conveyance', name: 'Conveyance Allowance', type: 'EARNING', annual: formData.conveyance || 0 },
    { id: 'special', name: 'Special Allowance', type: 'EARNING', annual: formData.special },
    { id: 'pf', name: 'Provident Fund', type: 'DEDUCTION', annual: formData.pf },
    ...(formData.customComponents || [])
  ];

  const [isBlinking, setIsBlinking] = useState(false);

  const handlePrint = () => {
    // blink the button once on click
    setIsBlinking(true);
    window.setTimeout(() => setIsBlinking(false), 300);

    const element = document.getElementById('offer-letter-content');
    if (!element) return;
    
    // Add export class to remove onscreen margins/shadows for a flawless A4 split
    element.classList.add('pdf-export');

    const opt = {
      margin:       0,
      filename:     `${formData.candidateName.replace(/\s+/g, '_')}_Offer_Letter.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
      pagebreak:    { mode: 'css' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      // Remove export class after generation
      element.classList.remove('pdf-export');
    });
  };

  return (
    <div className="app-container">
      <div className="controls-panel">
        
        <DetailsForm formData={formData} onChange={handleChange} />

        <SalaryCalculator 
          ctc={formData.ctc} 
          components={salaryComponents} 
          onCtcChange={handleCtcChange} 
          onComponentChange={handleComponentChange} 
          onAddComponent={handleAddComponent}
          onRemoveComponent={handleRemoveComponent}
        />

        <hr style={{ margin: '30px 0', border: '1px solid #e2e8f0' }} />

        <button className={`print-btn ${isBlinking ? 'blink' : ''}`} onClick={handlePrint} style={{ marginTop: '30px' }}>
          Download PDF
        </button>
      </div>

      <div className="preview-panel">
        <div id="offer-letter-content">
          <OfferLetter data={formData} />
        </div>
      </div>
    </div>
  );
}

export default App;
