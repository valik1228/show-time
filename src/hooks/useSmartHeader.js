const { useState, useEffect, useRef } = React;

function useSmartHeader() {
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);
  
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.pageYOffset || document.documentElement.scrollTop);
      if (currentScrollY > 80 && currentScrollY > lastScrollY.current + 5) {
        setNavHidden(true);
      } else if (currentScrollY < lastScrollY.current - 5 || currentScrollY <= 20) {
        setNavHidden(false);
      }
      lastScrollY.current = currentScrollY;
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return navHidden;
}