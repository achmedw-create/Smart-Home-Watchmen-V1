import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CameraConfig, OnboardingStep } from '../../types/camera';
import Step1Discovery from './steps/Step1Discovery';
import Step2StreamTest from './steps/Step2StreamTest';
import Step3Placement from './steps/Step3Placement';
import Step4Boundary from './steps/Step4Boundary';
import Step5Baseline from './steps/Step5Baseline';
import Step6SetupTest from './steps/Step6SetupTest';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

const STEPS: OnboardingStep[] = [
  'discovery',
  'stream-test',
  'placement',
  'boundary',
  'baseline',
  'setup-test'
];

const STEP_LABELS = [
  'Discovery',
  'Stream Test',
  'Placement',
  'Boundary',
  'Baseline',
  'Setup Test'
];

export default function WizardNavigator({
  onFinish,
  onGoToWelcome,
}: {
  onFinish?: (config: CameraConfig) => void;
  onGoToWelcome?: () => void;
}) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [config, setConfig] = useState<CameraConfig>({
    name: 'Main Pool Camera',
    streamUrl: '',
  });

  const currentStep = STEPS[currentStepIndex];

  const nextStep = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const updateConfig = (updates: Partial<CameraConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 'discovery':
        return !!config.streamUrl;
      case 'stream-test':
        return !!config.codec && !!config.resolution;
      case 'placement':
        return true; // Informative step
      case 'boundary':
        return (config.boundary?.length ?? 0) >= 3;
      case 'baseline':
        return !!config.baselineUrl;
      case 'setup-test':
        return true;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'discovery':
        return <Step1Discovery config={config} onUpdate={updateConfig} onNext={nextStep} />;
      case 'stream-test':
        return <Step2StreamTest config={config} onUpdate={updateConfig} onNext={nextStep} />;
      case 'placement':
        return <Step3Placement config={config} onUpdate={updateConfig} onNext={nextStep} />;
      case 'boundary':
        return <Step4Boundary config={config} onUpdate={updateConfig} onNext={nextStep} />;
      case 'baseline':
        return <Step5Baseline config={config} onUpdate={updateConfig} onNext={nextStep} />;
      case 'setup-test':
        return <Step6SetupTest config={config} onUpdate={updateConfig} onFinish={onFinish} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header / Progress Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6 gap-4">
            <h1 className="text-xl font-bold text-slate-900">PoolWatch AI Setup</h1>
            <div className="flex items-center gap-4 shrink-0">
              {onGoToWelcome && (
                <button
                  type="button"
                  onClick={onGoToWelcome}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Google sign-in
                </button>
              )}
              <div className="text-sm font-medium text-slate-500">
                Step {currentStepIndex + 1} of {STEPS.length}
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-blue-600 -translate-y-1/2 rounded-full transition-all duration-500"
              style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
            />
            <div className="relative flex justify-between">
              {STEP_LABELS.map((label, idx) => (
                <div key={label} className="flex flex-col items-center">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                      idx <= currentStepIndex 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white border-2 border-slate-200 text-slate-400'
                    }`}
                  >
                    {idx < currentStepIndex ? <CheckCircle2 size={18} /> : idx + 1}
                  </div>
                  <span className={`mt-2 text-[10px] font-medium uppercase tracking-wider hidden sm:block ${
                    idx <= currentStepIndex ? 'text-blue-600' : 'text-slate-400'
                  }`}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 min-h-[500px] flex flex-col"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Controls */}
      <footer className="bg-white border-t border-slate-200 p-6">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <button
            onClick={prevStep}
            disabled={currentStepIndex === 0}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all ${
              currentStepIndex === 0
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-600 hover:bg-slate-50 active:scale-95'
            }`}
          >
            <ChevronLeft size={20} />
            Back
          </button>

          {currentStepIndex < STEPS.length - 1 && (
            <button
              onClick={nextStep}
              disabled={!isStepValid()}
              className={`flex items-center gap-2 px-8 py-2.5 rounded-xl font-semibold transition-all shadow-lg ${
                isStepValid()
                  ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-blue-200'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
              }`}
            >
              Continue
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
