import {analyze} from './analysis';

async function summarizeArticle(text) {
  try {
    return (await analyze(text)).summary;
  } catch {
    return 'Preview (AI unavailable): ' + text.split(/(?<=[.!?]) +/).slice(0,2).join(' ');
  }
}

// Text-to-speech function
const speakText = (text) => {
  if ("speechSynthesis" in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  } else {
    console.error("Text-to-speech is not supported in this browser.");
  }
};

// Stop speech
const stopSpeech = () => {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
};

// Export module
// eslint-disable-next-line import/no-anonymous-default-export
export default { summarizeArticle, speakText, stopSpeech };
