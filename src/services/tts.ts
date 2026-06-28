// Text-to-Speech helper using the browser's built-in Web Speech API
export const getAvailableVoices = (): Promise<SpeechSynthesisVoice[]> => {
  return new Promise((resolve) => {
    let voices = window.speechSynthesis.getVoices();
    if (voices.length !== 0) {
      resolve(voices);
      return;
    }
    // Chrome / Safari load voices asynchronously
    window.speechSynthesis.onvoiceschanged = () => {
      voices = window.speechSynthesis.getVoices();
      resolve(voices);
    };
  });
};

export interface SpeakOptions {
  text: string;
  voiceName?: string;
  rate?: number; // Speed (0.1 to 10, default 1)
  pitch?: number; // Pitch (0 to 2, default 1)
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (e: any) => void;
  onBoundary?: (charIndex: number, charLength: number, word: string) => void;
}

let currentUtterance: SpeechSynthesisUtterance | null = null;

export const speakText = async (options: SpeakOptions): Promise<void> => {
  return new Promise(async (resolve, reject) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(options.text);
    currentUtterance = utterance;

    // Find the requested voice
    if (options.voiceName) {
      const voices = await getAvailableVoices();
      const voice = voices.find((v) => v.name === options.voiceName);
      if (voice) {
        utterance.voice = voice;
      }
    }

    // Attempt to set locale fallback if no specific voice name matches
    if (!utterance.voice) {
      const voices = await getAvailableVoices();
      // Try to find a Vietnamese voice first (matching default local language)
      const viVoice = voices.find((v) => v.lang.startsWith('vi'));
      if (viVoice) {
        utterance.voice = viVoice;
      }
    }

    utterance.rate = options.rate ?? 1.0;
    utterance.pitch = options.pitch ?? 1.0;

    utterance.onstart = () => {
      if (options.onStart) options.onStart();
    };

    utterance.onend = () => {
      currentUtterance = null;
      if (options.onEnd) options.onEnd();
      resolve();
    };

    utterance.onerror = (e) => {
      currentUtterance = null;
      if (options.onError) options.onError(e);
      reject(e);
    };

    utterance.onboundary = (event) => {
      if (options.onBoundary && event.name === 'word') {
        const charIndex = event.charIndex;
        // Estimate word length
        const remainingText = options.text.substring(charIndex);
        const nextSpace = remainingText.indexOf(' ');
        const wordLength = nextSpace === -1 ? remainingText.length : nextSpace;
        const word = options.text.substring(charIndex, charIndex + wordLength);
        options.onBoundary(charIndex, wordLength, word);
      }
    };

    window.speechSynthesis.speak(utterance);
  });
};

export const stopSpeaking = () => {
  window.speechSynthesis.cancel();
  currentUtterance = null;
};

export const isSpeaking = () => {
  return window.speechSynthesis.speaking;
};
