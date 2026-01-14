import React, { useState, useMemo, useEffect, useRef } from 'react';
import { QuizQuestion, shuffle } from '../services/quizService';
import { CheckIcon, SpeakerWaveIcon } from './icons';
import { speak, stopSpeech } from '../services/speechService';

interface RetrievalPracticeProps {
  questions: QuizQuestion[];
  onComplete: () => void;
  autoAudio: boolean;
  onToggleAudio: () => void;
  onViewDrafts: () => void;
  onViewOutlines: () => void;
  onBack: () => void;
  onSaveAndMenu: () => void;
  finalTime?: string;
}

const RetrievalPractice: React.FC<RetrievalPracticeProps> = ({ 
  questions, 
  onComplete, 
  autoAudio, 
  onToggleAudio,
  onViewDrafts,
  onViewOutlines,
  onBack,
  onSaveAndMenu,
  finalTime
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [tries, setTries] = useState(0);
  const [missedAny, setMissedAny] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [removedOption, setRemovedOption] = useState<string | null>(null);
  
  const [skipAttemptCount, setSkipAttemptCount] = useState(0);
  const [showSkipConfirmation, setShowSkipConfirmation] = useState(false);
  const [didTryToSkip, setDidTryToSkip] = useState(false);
  const [showSkipTooltip, setShowSkipTooltip] = useState(false);

  const timerRef = useRef<number | null>(null);
  const currentQuestion = questions[currentQuestionIndex];
  
  const randomizedOptions = useMemo(() => {
    return shuffle(currentQuestion.options);
  }, [currentQuestion.id]);

  const visibleOptions = useMemo(() => {
    if (!removedOption) return randomizedOptions;
    return randomizedOptions.filter(opt => opt !== removedOption);
  }, [randomizedOptions, removedOption]);

  useEffect(() => {
    if (autoAudio && !isCorrect) {
      const textToRead = `Question ${currentQuestionIndex + 1}. ${currentQuestion.text}. The options are: ${currentQuestion.options.join(". ")}`;
      speak(textToRead);
    }
  }, [currentQuestionIndex, autoAudio, isCorrect]);

  const handleAdvance = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopSpeech();
    setShowCelebration(false);
    const nextIdx = currentQuestionIndex + 1;
    
    let shouldFinish = false;
    if (nextIdx === 2) {
      if (missedAny) shouldFinish = true;
    } else if (nextIdx >= 3) {
      shouldFinish = true;
    }

    if (shouldFinish || nextIdx >= questions.length) {
      onComplete();
    } else {
      setCurrentQuestionIndex(nextIdx);
      setIsCorrect(false);
      setTries(0);
      setFeedback(null);
      setRemovedOption(null);
      setSkipAttemptCount(0);
      setShowSkipTooltip(false);
    }
  };

  const handleOptionClick = (option: string) => {
    if (isCorrect) return;
    const isAnswerCorrect = option === currentQuestion.correctAnswer;
    if (isAnswerCorrect) {
      setIsCorrect(true);
      setFeedback(null);
      setShowCelebration(true);
      setShowSkipTooltip(false);
      if (tries > 0) setMissedAny(true);
      const successMsg = didTryToSkip ? "You didn't give up! memory power-up." : "You nailed it!";
      if (autoAudio) speak(`Correct! ${successMsg}`);
      timerRef.current = window.setTimeout(() => { handleAdvance(); }, 10000);
    } else {
      setFeedback("Sorry, that's not it! Try again!");
      setTries(prev => prev + 1);
      setShakeKey(prev => prev + 1);
      if (autoAudio) speak("Sorry, that's not it! Try again!");
    }
  };

  const handleHelpClick = () => {
    const wrongOptions = currentQuestion.options.filter(opt => opt !== currentQuestion.correctAnswer);
    if (wrongOptions.length > 0) {
      const optionToRemove = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
      setRemovedOption(optionToRemove);
      if (autoAudio) speak("I've removed one incorrect option to help you out!");
    }
  };

  const handleSaveAndMenuIntercept = () => {
    if (skipAttemptCount === 0) {
      setSkipAttemptCount(1);
      setDidTryToSkip(true);
      setShowSkipTooltip(true);
      if (autoAudio) speak("When you pull info out of your brain, you help it stick. Try the question!");
    } else {
      setShowSkipConfirmation(true);
      if (autoAudio) speak("Are you sure you want to skip the question?");
    }
  };

  useEffect(() => { return () => { if (timerRef.current) window.clearTimeout(timerRef.current); stopSpeech(); }; }, []);

  return (
    <div className="fixed inset-0 bg-indigo-950/95 backdrop-blur-xl flex items-center justify-center z-[300] p-4 overflow-hidden select-none" onContextMenu={(e) => e.preventDefault()}>
      <div className="fixed top-4 right-4 z-[310] pointer-events-auto">
          <button onClick={onToggleAudio} className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black shadow-lg transition-all border ${autoAudio ? 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700' : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50'}`}>
              <SpeakerWaveIcon className="w-4 h-4" />{autoAudio ? 'STOP READ-ALOUD' : 'START READ-ALOUD'}
          </button>
      </div>
      {showCelebration && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {[...Array(60)].map((_, i) => (
            <div key={i} className="absolute animate-confetti" style={{ left: `${Math.random() * 100}%`, top: `-5%`, width: `${Math.random() * 8 + 4}px`, height: `${Math.random() * 12 + 6}px`, backgroundColor: ['#FDE047', '#4ADE80', '#60A5FA', '#F472B6', '#A78BFA', '#F97316'][Math.floor(Math.random() * 6)], borderRadius: Math.random() > 0.5 ? '50%' : '2px', animationDuration: `${Math.random() * 3 + 2}s`, animationDelay: `${Math.random() * 4}s`, opacity: 0, transform: `rotate(${Math.random() * 360}deg)` }} />
          ))}
        </div>
      )}
      <div className="flex flex-col w-full max-w-xl gap-6 z-20">
        <div className={`bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-fadeIn relative ${feedback ? 'shake-container' : ''}`} key={shakeKey}>
          <div className={`p-8 text-center text-white transition-colors duration-500 ${isCorrect ? 'bg-green-600' : 'bg-indigo-600'}`}>
            <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">{isCorrect ? 'Great Job! 🥳' : 'Quick Check!'}</h2>
            <p className="text-indigo-50 font-bold">{isCorrect ? (didTryToSkip ? "Your future self thanks you!" : "You nailed it!") : 'Answer correctly to finish your paragraph.'}</p>
            {isCorrect && finalTime && <div className="mt-2 bg-black/10 inline-block px-4 py-1 rounded-full text-xs font-black">Time spent: {finalTime}</div>}
          </div>
          <div className="p-8">
            {!isCorrect && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-black text-indigo-400 uppercase tracking-widest">Question {currentQuestionIndex + 1}</p>
                  <button onClick={() => speak(currentQuestion.text)} className="text-indigo-300 hover:text-indigo-600 transition-colors"><SpeakerWaveIcon className="w-4 h-4" /></button>
                </div>
                <h3 className="text-2xl font-black text-indigo-900 leading-tight">{currentQuestion.text}</h3>
              </div>
            )}
            <div className="space-y-3">
              {visibleOptions.map((option, idx) => {
                const isTheCorrectOne = option === currentQuestion.correctAnswer;
                return (
                  <button key={idx} onClick={() => handleOptionClick(option)} className={`w-full p-5 rounded-2xl border-2 text-left font-bold transition-all flex items-center justify-between group ${isCorrect && isTheCorrectOne ? 'bg-green-50 border-green-500 text-green-700 scale-[1.02] shadow-lg shadow-green-100' : isCorrect ? 'bg-slate-50 border-slate-100 text-slate-300 opacity-50' : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:translate-x-1'}`} disabled={isCorrect}>
                    <span className="pr-4">{option}</span>
                    <div className="flex items-center gap-2">
                       {!isCorrect && <button onClick={(e) => { e.stopPropagation(); speak(option); }} className="p-1 text-slate-300 hover:text-indigo-600 transition-colors"><SpeakerWaveIcon className="w-4 h-4" /></button>}
                       {isCorrect && isTheCorrectOne && <div className="bg-green-600 rounded-full p-1 animate-bounce"><CheckIcon className="w-5 h-5 text-white" /></div>}
                    </div>
                  </button>
                );
              })}
            </div>
            {!isCorrect && tries >= 2 && !removedOption && (
              <div className="mt-6 flex justify-center"><button onClick={handleHelpClick} className="text-indigo-600 font-black flex items-center gap-2 hover:scale-105 transition-all bg-indigo-50 px-6 py-2 rounded-full border border-indigo-100"><span className="text-xl">💡</span> Need help?</button></div>
            )}
            {feedback && !isCorrect && <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl text-red-600 font-black text-center animate-shake"><span className="mr-2">❌</span> {feedback}</div>}
            {isCorrect && (
              <div className="mt-8 flex flex-col items-center gap-6 animate-fadeIn">
                <div className="text-center">
                  <p className="text-slate-500 font-bold mb-4">{didTryToSkip ? "You didn't give up! Memory power-up." : "Moving on in a few seconds..."}</p>
                  <button onClick={handleAdvance} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3">{(currentQuestionIndex < 1) || (currentQuestionIndex === 1 && !missedAny) ? 'Next Question' : 'Finish & Save'} <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg></button>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={onBack} className="p-3 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-all border border-white/20 backdrop-blur-sm">Back</button>
            <button onClick={onViewDrafts} className="p-3 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-all border border-white/20 backdrop-blur-sm">Drafts</button>
            <button onClick={onViewOutlines} className="p-3 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-all border border-white/20 backdrop-blur-sm">Outlines</button>
            <div className="relative group">
              <button onClick={handleSaveAndMenuIntercept} className={`w-full p-3 rounded-xl font-bold transition-all border shadow-lg ${skipAttemptCount > 0 ? 'bg-red-600 text-white border-red-700' : 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700'}`}>Save & Menu</button>
              {showSkipTooltip && !isCorrect && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-80 bg-red-600 text-white text-lg p-6 rounded-2xl shadow-2xl animate-bounce pointer-events-none text-center font-black z-50 ring-4 ring-white/20">When you pull info out of your brain, you help it stick. Try the question!<div className="absolute top-full left-1/2 -translate-x-1/2 border-[12px] border-transparent border-t-red-600" /></div>
              )}
            </div>
        </div>
      </div>
      {showSkipConfirmation && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[400] p-4">
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl text-center max-w-sm w-full animate-fadeIn">
            <h3 className="text-2xl font-black text-indigo-900 mb-4">Are you sure?</h3>
            <p className="text-slate-600 font-bold mb-8">Skipping questions means your brain misses a chance to grow stronger. Are you sure you want to skip?</p>
            <div className="flex flex-col gap-3">
              <button onClick={() => onComplete()} className="bg-red-600 text-white py-4 rounded-xl font-black hover:bg-red-700 shadow-lg">Yes, skip</button>
              <button onClick={() => setShowSkipConfirmation(false)} className="bg-indigo-100 text-indigo-700 py-4 rounded-xl font-black hover:bg-indigo-200">No, I'll try it</button>
            </div>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `@keyframes shake { 0%, 100% { transform: translateX(0); } 15%, 45%, 75% { transform: translateX(-8px); } 30%, 60%, 90% { transform: translateX(8px); } } .animate-shake { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; } @keyframes confetti-fall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } } .animate-confetti { animation: confetti-fall linear forwards; } .shake-container { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; } .select-none { user-select: none; -webkit-user-select: none; }`}} />
    </div>
  );
};
export default RetrievalPractice;