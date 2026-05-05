"use client";

import { motion, HTMLMotionProps } from "framer-motion";



export default function Button({ 
  children, 
  ...props 
}: { 
  children: React.ReactNode;
} & Omit<HTMLMotionProps<"button">, "onDrag" | "onDragStart" | "onDragEnd">) {

  return (

    <motion.button

      whileHover={{ scale: 1.05 }}

      whileTap={{ scale: 0.97 }}

      className="px-6 py-3 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-400 dark:bg-accent-500 dark:text-white dark:hover:bg-accent-400 dark:hover:text-white transition-all duration-300 shadow-md hover:shadow-lg"

      {...props}

    >

      {children}

    </motion.button>

  );

}
