import { motion } from 'framer-motion';

export default function FeatureCard({
  icon: Icon,
  title,
  description,
  number,
  accent = 'orange',
  onClick
}) {
  const accents = {
    orange: 'bg-orange-100 text-orange-600',
    blue: 'bg-sky-100 text-sky-700',
    green: 'bg-emerald-100 text-emerald-700'
  };

  return (
    <motion.div
      whileHover={{ y: -9, rotateX: 2, rotateY: -2 }}
      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      onClick={onClick}
      className="group relative bg-white rounded-[26px]
        border border-slate-100 p-7
        shadow-[0_5px_18px_rgba(15,23,42,0.05)]
        hover:shadow-[0_24px_45px_rgba(15,23,42,0.13)]
        hover:border-orange-200 transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div className={`p-4 rounded-2xl ${accents[accent]}
          shadow-sm group-hover:scale-110 transition-transform`}>
          <Icon size={27} />
        </div>

        <span className="text-3xl font-black text-slate-100">
          {number}
        </span>
      </div>

      <h3 className="text-xl font-extrabold mt-7
        tracking-tight text-slate-900">
        {title}
      </h3>

      <p className="text-sm leading-7 text-slate-500 mt-3">
        {description}
      </p>
    </motion.div>
  );
}