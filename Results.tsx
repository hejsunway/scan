import React, { useState } from 'react';
import { ScanResult, UserProfile } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { AlertTriangle, CheckCircle, XCircle, Info, ChevronRight, RefreshCcw, User, Edit2, LogOut } from 'lucide-react';

interface ResultsProps {
  result: ScanResult;
  userProfile: UserProfile;
  onRescan: () => void;
  onEditProfile: () => void;
  onSwitchUser: () => void;
}

export const Results: React.FC<ResultsProps> = ({ result, userProfile, onRescan, onEditProfile, onSwitchUser }) => {
  const [showMenu, setShowMenu] = useState(false);
  
  const macroData = [
    { name: 'Protein', value: result.macros.protein, color: '#00f3ff' },
    { name: 'Carbs', value: result.macros.carbs, color: '#bc13fe' },
    { name: 'Fats', value: result.macros.fats, color: '#ff0055' },
  ];

  const getBadgeColor = (rec: string) => {
    switch (rec) {
      case 'Recommended': return 'text-neon-green border-neon-green bg-neon-green/10';
      case 'Avoid': return 'text-neon-red border-neon-red bg-neon-red/10';
      default: return 'text-yellow-400 border-yellow-400 bg-yellow-400/10';
    }
  };

  const getBadgeIcon = (rec: string) => {
      switch(rec) {
          case 'Recommended': return <CheckCircle size={20} />;
          case 'Avoid': return <XCircle size={20} />;
          default: return <Info size={20} />;
      }
  }

  return (
    <div className="min-h-screen bg-dark-bg text-gray-200 pb-20" onClick={() => setShowMenu(false)}>
      {/* Header Image Placeholder */}
      <div className="h-48 w-full bg-gradient-to-b from-gray-800 to-dark-bg relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://picsum.photos/800/400?food')] bg-cover bg-center opacity-40"></div>
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-dark-bg to-transparent"></div>
          
          {/* Profile Menu in Header */}
          <div className="absolute top-4 right-4 z-50">
             <div className="relative">
                <button 
                    onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }} 
                    className={`p-2 rounded-full transition-all ${showMenu ? 'bg-neon-blue text-black' : 'bg-black/40 text-white backdrop-blur-md border border-white/10'}`}
                >
                    <User size={20} />
                </button>
                
                {showMenu && (
                    <div className="absolute top-12 right-0 w-48 bg-dark-card border border-gray-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <button 
                            onClick={onEditProfile}
                            className="w-full text-left px-4 py-3 text-sm text-white hover:bg-white/5 flex items-center gap-2"
                        >
                            <Edit2 size={16} className="text-neon-blue" /> Edit Profile
                        </button>
                        <div className="h-px bg-gray-800" />
                        <button 
                            onClick={onSwitchUser}
                            className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                        >
                            <LogOut size={16} /> Switch User
                        </button>
                    </div>
                )}
            </div>
          </div>

          <div className="absolute bottom-4 left-6">
              <h1 className="text-3xl font-bold text-white shadow-black drop-shadow-lg">{result.foodName}</h1>
          </div>
      </div>

      <div className="px-6 -mt-8 relative z-10">
        
        {/* Main Verdict Card */}
        <div className="bg-dark-card border border-gray-800 rounded-2xl p-6 shadow-2xl mb-6">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Verdict</p>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getBadgeColor(result.recommendation)}`}>
                        {getBadgeIcon(result.recommendation)}
                        <span className="font-bold text-sm uppercase">{result.recommendation}</span>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Score</p>
                    <div className="text-3xl font-bold text-white">{result.suitabilityScore}<span className="text-sm text-gray-500">/100</span></div>
                </div>
            </div>
            
            <p className="text-sm text-gray-300 leading-relaxed border-l-2 border-gray-700 pl-4">
                {result.reasoning}
            </p>

            {result.healthWarnings.length > 0 && (
                <div className="mt-4 p-3 bg-neon-red/10 border border-neon-red/20 rounded-lg flex gap-3 items-start">
                    <AlertTriangle className="text-neon-red shrink-0" size={18} />
                    <ul className="text-xs text-neon-red/80 space-y-1">
                        {result.healthWarnings.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                </div>
            )}
        </div>

        {/* Nutrition Breakdown */}
        <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-dark-card border border-gray-800 rounded-2xl p-5 flex flex-col justify-center items-center">
                 <span className="text-4xl font-bold text-white mb-1">{result.calories}</span>
                 <span className="text-xs text-neon-blue uppercase tracking-widest">Calories</span>
            </div>
            <div className="bg-dark-card border border-gray-800 rounded-2xl p-5 flex flex-col justify-center items-center relative overflow-hidden">
                <div className="h-24 w-full">
                     <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={macroData}
                                innerRadius={25}
                                outerRadius={40}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {macroData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                ))}
                            </Pie>
                        </PieChart>
                     </ResponsiveContainer>
                </div>
                <div className="flex justify-between w-full text-[10px] text-gray-400 mt-2 px-2">
                    <span className="text-neon-blue">P</span>
                    <span className="text-neon-purple">C</span>
                    <span className="text-neon-red">F</span>
                </div>
            </div>
        </div>

        {/* Macros Detail */}
        <div className="bg-dark-card border border-gray-800 rounded-2xl p-6 mb-6">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <ActivityIcon /> Macro Distribution
            </h3>
            <div className="space-y-4">
                {macroData.map((macro) => (
                    <div key={macro.name}>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-400">{macro.name}</span>
                            <span className="text-white font-mono">{macro.value}g</span>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                            <div 
                                className="h-full rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${Math.min((macro.value / 100) * 100, 100)}%`, backgroundColor: macro.color }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Actionable Advice */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 border border-gray-700">
             <h3 className="text-white font-bold mb-2">AI Consultant Says</h3>
             <p className="text-neon-blue text-sm font-medium mb-4">{result.portionAdvice}</p>
             <div className="text-xs text-gray-400">
                 Based on your goal to <span className="text-white">{userProfile.goal}</span> and current statistics.
             </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 w-full px-6 flex justify-center z-50">
          <button 
            onClick={onRescan}
            className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold shadow-lg hover:bg-gray-200 transition-colors"
          >
              <RefreshCcw size={18} />
              Scan Another Meal
          </button>
      </div>
    </div>
  );
};

const ActivityIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neon-blue">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
)