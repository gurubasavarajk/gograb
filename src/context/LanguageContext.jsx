import { createContext, useContext, useState, useEffect } from 'react'

const LanguageContext = createContext(null)

export const TRANSLATIONS = {
  en: {
    home: 'Home',
    nearbyShops: 'Nearby Shops',
    categories: 'Categories',
    becomeSeller: 'Become a Seller',
    vendorConsole: 'Vendor Console',
    searchPlaceholder: 'Search products from local merchants...',
    cart: 'Cart',
    wishlist: 'Wishlist',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    account: 'Account',
    myOrders: 'My Orders',
    topDeals: 'Top Deals',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    outOfStock: 'Out of Stock',
    compare: 'Compare',
    verifiedSeller: 'Verified Seller',
    downloadInvoice: 'Download Tax Invoice',
    heroTag: 'WELCOME TO GOGRAB',
    heroTitle: 'India’s Premier Multi-Vendor Shopping Marketplace',
    heroSubtitle: 'Discover authentic products from verified regional vendors with secure Cashfree checkout.',
    noProducts: 'No products available yet',
    voiceListening: 'Listening... Speak your search',
    voiceUnsupported: 'Voice search is not supported in this browser.',
  },
  kn: {
    home: 'ಮುಖಪುಟ',
    nearbyShops: 'ಹತ್ತಿರದ ಅಂಗಡಿಗಳು',
    categories: 'ವರ್ಗಗಳು',
    becomeSeller: 'ಮಾರಾಟಗಾರರಾಗಿ',
    vendorConsole: 'ಮಾರಾಟಗಾರರ ಕನ್ಸೋಲ್',
    searchPlaceholder: 'ಸ್ಥಳೀಯ ವ್ಯಾಪಾರಿಗಳಿಂದ ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ...',
    cart: 'ಕಾರ್ಟ್',
    wishlist: 'ಮೆಚ್ಚಿನವುಗಳು',
    signIn: 'ಲಾಗಿನ್',
    signOut: 'ಸೈನ್ ಔಟ್',
    account: 'ಖಾತೆ',
    myOrders: 'ನನ್ನ ಆದೇಶಗಳು',
    topDeals: 'ಅತ್ಯುತ್ತಮ ಡೀಲ್‌ಗಳು',
    addToCart: 'ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ',
    buyNow: 'ಈಗಲೇ ಖರೀದಿಸಿ',
    outOfStock: 'ಸ್ಟಾಕ್ ಮುಗಿದಿದೆ',
    compare: 'ಹೋಲಿಸಿ',
    verifiedSeller: 'ಪರಿಶೀಲಿಸಿದ ಮಾರಾಟಗಾರ',
    downloadInvoice: 'ಜಿಎಸ್ಟಿ ಸರಕುಪಟ್ಟಿ ಡೌನ್‌ಲೋಡ್',
    heroTag: 'ಗೋ ಗ್ರ್ಯಾಬ್‌ಗೆ ಸುಸ್ವಾಗತ',
    heroTitle: 'ಭಾರತದ ಪ್ರಮುಖ ಸ್ಥಳೀಯ ಡಿಜಿಟಲ್ ಮಾರುಕಟ್ಟೆ',
    heroSubtitle: 'ಕ್ಯಾಶ್‌ಫ್ರೀ ಸುರಕ್ಷಿತ ಪಾವತಿಯೊಂದಿಗೆ ಸ್ಥಳೀಯ ಅಂಗಡಿಗಳಿಂದ ಅಧಿಕೃತ ಉತ್ಪನ್ನಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.',
    noProducts: 'ಇನ್ನೂ ಯಾವುದೇ ಉತ್ಪನ್ನಗಳು ಲಭ್ಯವಿಲ್ಲ',
    voiceListening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇವೆ... ಮಾತನಾಡಿ',
    voiceUnsupported: 'ಧ್ವನಿ ಹುಡುಕಾಟ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
  },
  hi: {
    home: 'होम',
    nearbyShops: 'आस-पास की दुकानें',
    categories: 'श्रेणियां',
    becomeSeller: 'विक्रेता बनें',
    vendorConsole: 'विक्रेता पोर्टल',
    searchPlaceholder: 'स्थानीय दुकानों से उत्पाद खोजें...',
    cart: 'कार्ट',
    wishlist: 'विशलिस्ट',
    signIn: 'साइन इन',
    signOut: 'लॉग आउट',
    account: 'खाता',
    myOrders: 'मेरे ऑर्डर्स',
    topDeals: 'खास छूट',
    addToCart: 'कार्ट में जोड़ें',
    buyNow: 'अभी खरीदें',
    outOfStock: 'उपलब्ध नहीं है',
    compare: 'तुलना करें',
    verifiedSeller: 'सत्यापित विक्रेता',
    downloadInvoice: 'जीएसटी चालान डाउनलोड करें',
    heroTag: 'गोग्रैब में आपका स्वागत है',
    heroTitle: 'भारत का प्रमुख स्थानीय डिजिटल मार्केटप्लेस',
    heroSubtitle: 'सुरक्षित कैशफ्री भुगतान के साथ अपने क्षेत्र के सत्यापित विक्रेताओं से उत्पाद खरीदें।',
    noProducts: 'अभी तक कोई उत्पाद उपलब्ध नहीं है',
    voiceListening: 'सुन रहे हैं... बोलिए',
    voiceUnsupported: 'इस ब्राउज़र में वॉयस सर्च समर्थित नहीं है।',
  },
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en') // 'en' | 'kn' | 'hi'

  useEffect(() => {
    try {
      const saved = localStorage.getItem('gograb_lang')
      if (saved && TRANSLATIONS[saved]) setLang(saved)
    } catch {}
  }, [])

  const changeLanguage = (newLang) => {
    if (TRANSLATIONS[newLang]) {
      setLang(newLang)
      try {
        localStorage.setItem('gograb_lang', newLang)
      } catch {}
    }
  }

  const t = (key) => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key
  }

  return (
    <LanguageContext.Provider value={{ lang, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
