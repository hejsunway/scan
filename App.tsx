import React, { useState, useEffect } from 'react';
import { Onboarding } from './components/Onboarding';
import { Scanner } from './components/Scanner';
import { Results } from './components/Results';
import { UserProfile, MealType, ScanResult, AnalysisStatus } from './types';
import { analyzeFoodVideo } from './services/geminiService';
import { Loader2 } from 'lucide-react';

enum View {
  Onboarding = 'ONBOARDING',
  Scanner = 'SCANNER',
  Processing = 'PROCESSING',
  Results = 'RESULTS',
}

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.Onboarding);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load profile from local storage if available (simple persistence)
  useEffect(() => {
      const saved = localStorage.getItem('nutriScanProfile');
      if (saved) {
          try {
              setUserProfile(JSON.parse(saved));
              setView(View.Scanner);
          } catch(e) {
              console.error("Failed to parse saved profile");
          }
      }
  }, []);

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('nutriScanProfile', JSON.stringify(profile));
    setView(View.Scanner);
  };

  const handleEditProfile = () => {
    // Navigate to onboarding but keep the current profile data to populate the form
    setView(View.Onboarding);
  };

  const handleSwitchUser = () => {
    // Clear everything
    setUserProfile(null);
    setScanResult(null);
    localStorage.removeItem('nutriScanProfile');
    setView(View.Onboarding);
  };

  const handleScan = async (videoBlob: Blob, mealType: MealType) => {
    if (!userProfile) return;
    
    setView(View.Processing);
    setError(null);

    try {
      const result = await analyzeFoodVideo(videoBlob, userProfile, mealType);
      setScanResult(result);
      setView(View.Results);
    } catch (err: any) {
      console.error("Scan failed", err);
      setError("We couldn't analyze that video. Please try again with better lighting and a steady hand.");
      // In a real app, maybe go back to scanner after a delay or show an error modal
      setTimeout(() => setView(View.Scanner), 4000);
    }
  };

  const resetScan = () => {
    setScanResult(null);
    setView(View.Scanner);
  };

  return (
    <div className="bg-dark-bg min-h-screen text-white font-sans selection:bg-neon-blue selection:text-black">
      {view === View.Onboarding && (
        <Onboarding 
          onComplete={handleOnboardingComplete} 
          initialData={userProfile} // Pass current profile if editing
        />
      )}

      {view === View.Scanner && (
        <>
            {error && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] bg-red-500/90 text-white px-4 py-2 rounded-lg text-sm shadow-lg max-w-xs text-center">
                    {error}
                </div>
            )}
            <Scanner 
              onScan={handleScan} 
              onCancel={() => {}} 
              onEditProfile={handleEditProfile}
              onSwitchUser={handleSwitchUser}
            />
        </>
      )}

      {view === View.Processing && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
            <div className="relative">
                <div className="w-24 h-24 border-t-4 border-neon-blue rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="text-white animate-pulse" size={32} />
                </div>
            </div>
            <h2 className="mt-8 text-2xl font-bold text-white tracking-widest animate-pulse">ANALYZING</h2>
            <p className="text-gray-500 mt-2 text-sm font-mono">Uploading 360° Scan Data...</p>
            <p className="text-gray-600 text-xs mt-1">Using Gemini 3 Vision</p>
        </div>
      )}

      {view === View.Results && scanResult && userProfile && (
        <Results 
          result={scanResult} 
          userProfile={userProfile} 
          onRescan={resetScan}
          onEditProfile={handleEditProfile}
          onSwitchUser={handleSwitchUser} 
        />
      )}
    </div>
  );
};

export default App;