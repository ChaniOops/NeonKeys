import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { TitleScreen } from './ui/TitleScreen';
import { Studio } from './ui/Studio';
import { startAudio } from './audio/engine';

export default function App() {
  const [started, setStarted] = useState(false);

  return (
    <AnimatePresence mode="wait">
      {!started ? (
        <TitleScreen
          key="title"
          onStart={async () => {
            await startAudio();
            setStarted(true);
          }}
        />
      ) : (
        <Studio key="studio" />
      )}
    </AnimatePresence>
  );
}
