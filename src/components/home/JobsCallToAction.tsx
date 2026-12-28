import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Briefcase, ArrowRight } from 'lucide-react';

const JobsCallToAction = () => {
  return (
    <motion.section 
      className="py-16 md:py-20 bg-card border-y border-border relative overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {/* Elegant background elements */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-10 w-64 h-64 bg-ultraviolet rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-10 w-48 h-48 bg-aurora-rose rounded-full blur-3xl" />
      </div>
      
      <div className="container mx-auto px-4 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <motion.div 
            className="flex items-center justify-center mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <motion.div
              className="p-3.5 bg-soft-violet rounded-2xl mr-4"
            >
              <Briefcase className="h-7 w-7 text-primary" strokeWidth={1.75} />
            </motion.div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-bold text-foreground leading-tight">
              Your Dream Job Awaits
            </h2>
          </motion.div>
          
          <motion.p 
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto font-inter leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Don't let another opportunity slip by. Browse hundreds of <em className="text-primary font-semibold">beauty industry jobs</em> 
            and take the next step in your career today.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-col items-center gap-4"
          >
            {/* Primary CTA */}
            <Link to="/jobs">
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <Button 
                  size="lg" 
                  className="group h-auto whitespace-normal font-inter font-semibold px-8 sm:px-12 py-4 rounded-xl text-base sm:text-lg shadow-pearl-lift relative overflow-hidden"
                  aria-label="Browse all available jobs"
                >
                  <span className="relative z-10 flex items-center">
                    <span className="mr-3">🚀 Browse 1,000+ Dream Jobs</span>
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" strokeWidth={1.75} />
                  </span>
                </Button>
              </motion.div>
            </Link>
            
            {/* Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link to="/signup?redirect=%2F">
                <Button variant="outline" className="bg-card hover:bg-soft-violet text-primary hover:text-primary-hover border-input font-inter font-semibold">
                  ✨ Create Your Free Account
                </Button>
              </Link>
              
              <Link to="/signin?redirect=%2F">
                <Button variant="ghost" className="text-primary hover:text-primary-hover hover:bg-soft-violet font-inter font-medium">
                  Welcome Back! Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default JobsCallToAction;