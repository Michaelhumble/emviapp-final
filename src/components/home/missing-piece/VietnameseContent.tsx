
import React from "react";
import { motion } from "framer-motion";

const VietnameseContent = () => {
  const contentBlocks = [
    {
      title: "Kinh Doanh Của Bạn, Được Nâng Cấp",
      content: "Chúng tôi giúp bạn mang khách hàng đến tận tiệm. Giúp bạn tìm những thợ giỏi, có kinh nghiệm, và đưa ra những ưu đãi tốt nhất — để bạn quản lý tiệm dễ dàng và đạt hiệu quả cao.",
      gradient: "  ",
      accentColor: "border-border"
    },
    {
      title: "Hãy để A.I thông minh của EmviApp lo mọi thứ cho bạn — bạn chỉ cần tập trung làm điều mình yêu thích và phát triển sự nghiệp của mình.",
      content: "",
      gradient: "  ",
      accentColor: "border-border",
      isAIBlock: true
    },
    {
      title: "Nếu bạn không dùng thử EmviApp... Chắc chắn bạn đang bỏ lỡ một công nghệ có thể giải quyết rất nhiều việc cùng một lúc. 😔",
      content: "",
      gradient: "  ",
      accentColor: "border-border",
      isWarning: true
    }
  ];

  return (
    <>
      {contentBlocks.map((block, index) => (
        <motion.div
          key={index}
          className="group"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: index * 0.15 }}
        >
          <div 
            className={`relative p-8 md:p-10 rounded-2xl  border transition-all duration-300 hover:scale-[1.02] hover:shadow-pearl ${block.accentColor}`}
            style={{
              background: "hsl(var(--card))",
              boxShadow: "var(--shadow-pearl)"
            }}
          >
            {/* Gradient overlay */}
            <div className={`absolute inset-0 bg-card ${block.gradient} rounded-2xl opacity-50`} />
            
            {/* Content */}
            <div className="relative z-10 space-y-4">
              <h3 className={`font-playfair font-bold text-foreground leading-tight ${
                block.isAIBlock ? 'text-2xl md:text-3xl' : 
                block.isWarning ? 'text-xl md:text-2xl' : 
                'text-2xl md:text-3xl'
              }`}>
                {block.title}
              </h3>
              
              {block.content && (
                <p className="text-lg md:text-xl text-ink-secondary leading-relaxed font-medium">
                  {block.content}
                </p>
              )}
            </div>
            
            {/* Subtle shine effect */}
            <div className="absolute top-0 left-0 w-full h-1 bg-card    opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </motion.div>
      ))}
    </>
  );
};

export default VietnameseContent;
