import React, { useState } from 'react';
import { UserProfile, Gender, Goal } from '../types';
import { Input, Select } from './Input';
import { ArrowRight, Activity } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  initialData?: UserProfile | null;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, initialData }) => {
  const [formData, setFormData] = useState<Partial<UserProfile>>(initialData || {
    gender: Gender.Male,
    goal: Goal.Maintain,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (formData.name && formData.age && formData.height && formData.weight) {
      onComplete(formData as UserProfile);
    }
  };

  const handleChange = (field: keyof UserProfile, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-dark-bg relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-lg bg-dark-card/80 backdrop-blur-xl border border-gray-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-neon-blue/20 rounded-lg text-neon-blue">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {initialData ? 'Update Profile' : 'Setup Profile'}
            </h1>
            <p className="text-gray-400 text-sm">
              {initialData ? 'Modify your details below.' : 'Personalize your AI nutritionist.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Full Name"
            placeholder="John Doe"
            value={formData.name || ''}
            onChange={(e) => handleChange('name', e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Age"
              type="number"
              placeholder="25"
              value={formData.age || ''}
              onChange={(e) => handleChange('age', parseInt(e.target.value))}
              required
            />
            <Select
              label="Gender"
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              options={[
                { label: 'Male', value: Gender.Male },
                { label: 'Female', value: Gender.Female },
                { label: 'Other', value: Gender.Other },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Height (cm)"
              type="number"
              placeholder="175"
              value={formData.height || ''}
              onChange={(e) => handleChange('height', parseInt(e.target.value))}
              required
            />
            <Input
              label="Weight (kg)"
              type="number"
              placeholder="70"
              value={formData.weight || ''}
              onChange={(e) => handleChange('weight', parseInt(e.target.value))}
              required
            />
          </div>

          <Select
            label="Primary Goal"
            value={formData.goal}
            onChange={(e) => handleChange('goal', e.target.value)}
            options={[
              { label: 'Lose Weight', value: Goal.LoseWeight },
              { label: 'Maintain Weight', value: Goal.Maintain },
              { label: 'Build Muscle', value: Goal.GainMuscle },
            ]}
          />

          <Input
            label="Dietary Restrictions (Optional)"
            placeholder="e.g. Vegan, Keto, Gluten-free"
            value={formData.dietaryRestrictions || ''}
            onChange={(e) => handleChange('dietaryRestrictions', e.target.value)}
          />

           <Input
            label="Allergies (Optional)"
            placeholder="e.g. Peanuts, Shellfish"
            value={formData.allergies || ''}
            onChange={(e) => handleChange('allergies', e.target.value)}
          />

          <button
            type="submit"
            className="w-full mt-6 bg-gradient-to-r from-neon-blue to-blue-600 hover:from-blue-400 hover:to-blue-700 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_0_20px_rgba(0,243,255,0.3)]"
          >
            {initialData ? 'Save Changes' : 'Start Scanning'}
            <ArrowRight size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};
