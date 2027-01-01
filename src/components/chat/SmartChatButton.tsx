import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun } from 'lucide-react';

interface SmartChatButtonProps {
  onClick: () => void;
  isOpen: boolean;
  userPreferredSide?: 'left' | 'right' | 'auto';
  language?: 'en' | 'vi';
}

// Default to the bottom right. Honor an explicit visitor preference without
// collecting touch coordinates or trying to infer handedness.
export const SmartChatButton: React.FC<SmartChatButtonProps> = ({
  onClick, isOpen, userPreferredSide = 'auto', language = 'en',
}) => {
  const vi = language === 'vi';
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          className="sunshine-launcher-wrap"
          data-side={userPreferredSide === 'left' ? 'left' : 'right'}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.18 }}
        >
          <motion.button
            type="button" className="emvi-sunshine-pill"
            data-sunshine-launcher aria-haspopup="dialog"
            aria-label={vi ? 'Trò chuyện với Little Sunshine' : 'Chat with Little Sunshine'}
            onClick={onClick}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          >
            <span className="emvi-sunshine-orb" aria-hidden="true">
              <Sun strokeWidth={1.9} size={28} />
            </span>
            <span className="emvi-sunshine-label">{vi ? 'Hỏi Sunshine' : 'Ask Sunshine'}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
