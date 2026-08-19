export function createSpeechRecognizer({ onResult, onStart, onEnd, onError }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    if (onStart) {
      onStart();
    }
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (onResult) {
      onResult(transcript);
    }
  };

  recognition.onend = () => {
    if (onEnd) {
      onEnd();
    }
  };

  recognition.onerror = (event) => {
    if (onError) {
      onError(event.error);
    }
  };

  return recognition;
}
