import React, { createContext, useState, useContext } from 'react';

const TranslationContext = createContext();

const translations = {
  en: {
    navHome: 'Home',
    navShop: 'Shop',
    navCart: 'Cart',
    navWishlist: 'Wishlist',
    navProfile: 'Profile',
    navAdmin: 'Admin Panel',
    navLogout: 'Log Out',
    searchPlaceholder: 'Search for products (Click mic for voice search)...',
    categories: 'Categories',
    recommended: 'AI Recommended Products',
    chatbotTitle: 'AI Shopping Assistant',
    chatbotIntro: 'Ask me to recommend products, search the catalog, or track your orders!',
    compareProducts: 'Compare Products',
    recentlyViewed: 'Recently Viewed',
    addToCart: 'Add to Cart',
    addedToCart: 'Added to Cart',
    totalPrice: 'Total Price',
    checkout: 'Checkout',
    emptyCart: 'Your cart is empty',
    emptyWishlist: 'Your wishlist is empty',
    orderTracking: 'Order Tracking',
    reviewsSentiment: 'AI Sentiment Review Breakdown',
  },
  es: {
    navHome: 'Inicio',
    navShop: 'Tienda',
    navCart: 'Carrito',
    navWishlist: 'Favoritos',
    navProfile: 'Perfil',
    navAdmin: 'Panel Admin',
    navLogout: 'Cerrar Sesión',
    searchPlaceholder: 'Buscar productos (Clic mic para voz)...',
    categories: 'Categorías',
    recommended: 'Productos Recomendados por IA',
    chatbotTitle: 'Asistente de Compra IA',
    chatbotIntro: '¡Pregúntame para recomendar productos, buscar catálogo o rastrear pedidos!',
    compareProducts: 'Comparar Productos',
    recentlyViewed: 'Visto Recientemente',
    addToCart: 'Añadir al Carrito',
    addedToCart: 'Añadido',
    totalPrice: 'Precio Total',
    checkout: 'Pagar',
    emptyCart: 'Tu carrito está vacío',
    emptyWishlist: 'Tu lista de favoritos está vacía',
    orderTracking: 'Rastreo de Pedido',
    reviewsSentiment: 'Análisis de Sentimiento IA',
  },
  fr: {
    navHome: 'Accueil',
    navShop: 'Boutique',
    navCart: 'Panier',
    navWishlist: 'Favoris',
    navProfile: 'Profil',
    navAdmin: 'Admin Panel',
    navLogout: 'Déconnexion',
    searchPlaceholder: 'Rechercher des produits (Clic micro pour voix)...',
    categories: 'Catégories',
    recommended: 'Produits Recommandés par l\'IA',
    chatbotTitle: 'Assistant d\'Achat IA',
    chatbotIntro: 'Demandez-moi de recommander des produits, chercher le catalogue ou suivre vos commandes !',
    compareProducts: 'Comparer les Produits',
    recentlyViewed: 'Récemment Consultés',
    addToCart: 'Ajouter au Panier',
    addedToCart: 'Ajouté',
    totalPrice: 'Prix Total',
    checkout: 'Passer la Commande',
    emptyCart: 'Votre panier est vide',
    emptyWishlist: 'Votre liste de favoris est vide',
    orderTracking: 'Suivi de Commande',
    reviewsSentiment: 'Analyse Sentimentale de l\'IA',
  }
};

export const TranslationProvider = ({ children }) => {
  const [lang, setLang] = useState('en');

  const t = (key) => {
    return translations[lang][key] || translations['en'][key] || key;
  };

  return (
    <TranslationContext.Provider value={{ lang, setLang, t }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => useContext(TranslationContext);
