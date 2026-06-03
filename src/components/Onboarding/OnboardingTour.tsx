import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagicWand, Lightning, ArrowRight, Check } from '@phosphor-icons/react';
import { useSettingsStore } from '../../store/settingsStore';

export function OnboardingTour() {
  const { updateSettings } = useSettingsStore();
  const [step, setStep] = useState(0);

  const complete = () => updateSettings({ hasCompletedOnboarding: true });

  const steps = [
    {
      title: 'Welcome to Nudge',
      desc: 'Your new, lightning-fast Kanban dashboard. Always there when you open a new tab.',
      icon: <MagicWand size={32} weight="fill" className="text-violet-500" />,
    },
    {
      title: 'Speed is key',
      desc: 'Press Ctrl+K anytime to quickly jump between boards, find cards, or create new ones without touching your mouse.',
      icon: <Lightning size={32} weight="fill" className="text-amber-500" />,
    },
    {
      title: "You're all set",
      desc: 'Create boards, drag tasks, and set reminders. Your data syncs automatically.',
      icon: <Check size={32} weight="fill" className="text-emerald-500" />,
    },
  ];

  const current = steps[step];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-8 flex flex-col items-center text-center overflow-hidden relative"
      >
        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center mb-6 shadow-sm">
          {current.icon}
        </div>
        
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-3">
          {current.title}
        </h2>
        
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
          {current.desc}
        </p>

        <div className="flex items-center justify-between w-full">
          {/* Dots */}
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === step ? 'bg-violet-500 w-4' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => {
              if (step < steps.length - 1) setStep(s => s + 1);
              else complete();
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm active:scale-95"
          >
            {step < steps.length - 1 ? (
              <>Next <ArrowRight size={16} weight="bold" /></>
            ) : (
              'Get Started'
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
