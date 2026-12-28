
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerTrigger, DrawerClose } from '@/components/ui/drawer';
import { Globe, Check, X } from 'lucide-react';
import { setLanguagePreference, getLanguagePreference, addLanguageChangeListener } from '@/utils/languagePreference';

interface LanguageToggleProps {
  className?: string;
  minimal?: boolean;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ className, minimal = false }) => {
  const premium = ['/', '/jobs', '/salons', '/post-job', '/sell-salon'].includes(useLocation().pathname);
  const [language, setLanguage] = useState<"en" | "vi">(getLanguagePreference());
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const removeListener = addLanguageChangeListener((newLanguage) => {
      setLanguage(newLanguage);
    });
    
    return removeListener;
  }, []);

  const handleLanguageChange = (value: "en" | "vi") => {
    if (value && (value === 'en' || value === 'vi')) {
      setLanguage(value);
      setLanguagePreference(value);
      setDrawerOpen(false);
    }
  };

  // Enhanced language drawer - more compact
  const renderLanguageDrawer = () => (
    <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DrawerTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="flex items-center gap-2 border border-border bg-card rounded-full px-3 py-1 h-11 text-foreground"
          aria-label={language === "en" ? "Language: English" : "Ngôn ngữ: Tiếng Việt"}
        >
          <Globe className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
          <span className="text-sm font-medium xl:hidden" aria-hidden="true">
            {language === "en" ? "EN" : "VI"}
          </span>
          <span className="hidden text-sm font-medium xl:inline">
            {language === "en" ? "English" : "Tiếng Việt"}
          </span>
        </Button>
      </DrawerTrigger>
      <DrawerContent className="px-4 pb-4 pt-2 max-h-48">
        <div className="flex justify-between items-center mb-2 pt-2">
          <h3 className="text-base font-medium text-center flex-1">{language === "vi" ? "Chọn ngôn ngữ" : "Choose Language"}</h3>
          <DrawerClose asChild>
            <Button variant="ghost" size="sm" className="rounded-full w-11 h-11 p-0">
              <X className="h-4 w-4" />
              <span className="sr-only">{language === "vi" ? "Đóng" : "Close"}</span>
            </Button>
          </DrawerClose>
        </div>
        <div className="flex flex-col space-y-2">
          <Button
            variant={language === 'en' ? 'default' : 'outline'}
            className="w-full h-11 justify-start text-base font-medium"
            onClick={() => handleLanguageChange('en')}
          >
            <Globe className="mr-2 h-4 w-4" /> English
            {language === 'en' && <Check className="ml-auto h-4 w-4" />}
          </Button>
          <Button
            variant={language === 'vi' ? 'default' : 'outline'}
            className="w-full h-11 justify-start text-base font-medium"
            onClick={() => handleLanguageChange('vi')}
          >
            <Globe className="mr-2 h-4 w-4" /> Tiếng Việt
            {language === 'vi' && <Check className="ml-auto h-4 w-4" />}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );

  if (premium) return <div className="premium-language" role="group" aria-label="Language">{(['en', 'vi'] as const).map(value => <button key={value} onClick={() => handleLanguageChange(value)} aria-pressed={language === value}>{value.toUpperCase()}</button>)}</div>;

  return (
    <div className={`flex items-center ${className}`}>
      {renderLanguageDrawer()}
    </div>
  );
};

export default LanguageToggle;
