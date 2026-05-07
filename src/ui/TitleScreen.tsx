import { motion } from 'framer-motion';
import './TitleScreen.css';

type Props = {
  onStart: () => void;
};

export function TitleScreen({ onStart }: Props) {
  return (
    <motion.div
      className="title-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h1 className="title-screen__logo">NEONKEYS</h1>
      <p className="title-screen__subtitle">
        type or tap keys to play. press space or tap REC to record.
      </p>
      <button className="title-screen__cta" onClick={onStart}>
        Start Playing
      </button>
    </motion.div>
  );
}
