
import React from "react";
import { motion } from "framer-motion";

interface AIFeatureCardProps {
  feature: {
    icon: React.ReactNode;
    title: string;
    description: string;
    gradient: string;
    accentColor: string;
  };
  index: number;
}

const AIFeatureCard = ({ feature, index }: AIFeatureCardProps) => {
  return (
    <motion.div
      className="group cursor-pointer"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
    >
      <div 
        className={`relative p-8 md:p-10 rounded-3xl  border transition-all duration-300 hover:shadow-pearl ${feature.accentColor}`}
        style={{
          background: "hsl(var(--card))",
          boxShadow: "var(--shadow-pearl)"
        }}
      >
        {/* Gradient overlay */}
        <div className={`absolute inset-0 bg-card ${feature.gradient} rounded-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-300`} />
        
        {/* Content */}
        <div className="relative z-10 space-y-6">
          {/* Icon with premium styling */}
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-card   shadow-pearl group-hover:scale-110 transition-transform duration-300">
            <div className="text-primary group-hover:text-primary transition-colors duration-300">
              {feature.icon}
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-playfair font-bold text-2xl md:text-3xl text-foreground leading-tight group-hover:text-foreground transition-colors duration-300">
              {feature.title}
            </h3>
            
            <p className="text-lg md:text-xl text-ink-secondary leading-relaxed font-medium group-hover:text-foreground transition-colors duration-300">
              {feature.description}
            </p>
          </div>
        </div>
        
        {/* Premium shine effect */}
        <div className="absolute top-0 left-0 w-full h-2 bg-card    opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-3xl" />
        
        {/* Subtle border glow on hover */}
        <div className="absolute inset-0 rounded-3xl border border-border opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
    </motion.div>
  );
};

export default AIFeatureCard;
