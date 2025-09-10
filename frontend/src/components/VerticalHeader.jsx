import { motion } from "framer-motion";

const VerticalHeader = ({ text }) => {
  return (
    <div className="absolute left-0 top-0 h-full flex items-center">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.08 }}
        className="flex flex-col items-center space-y-2"
      >
        {text.split("").map((char, index) => (
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="text-2xl font-bold uppercase tracking-widest text-gray-800 hover:text-pink-500"
          >
            {char}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
};

export default VerticalHeader;
