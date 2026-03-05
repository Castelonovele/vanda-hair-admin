import { motion } from 'framer-motion';
import { ReactNode, forwardRef } from 'react';

const PageTransition = forwardRef<HTMLDivElement, { children: ReactNode }>(
  ({ children }, ref) => (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
);

PageTransition.displayName = 'PageTransition';

export default PageTransition;
