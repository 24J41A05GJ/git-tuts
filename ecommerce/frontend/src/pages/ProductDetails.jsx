import React, { useEffect, useState } from 'react';
import { Star, Heart, GitCompare, Sparkles, AlertCircle, ShoppingCart, MessageSquare, Users, HelpCircle, Send, Plus, Check, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import ProductCard from '../components/ProductCard';
import ZoomOnHover from '../components/ZoomOnHover';
import Product360Viewer from '../components/Product360Viewer';
import ARTryOnModal from '../components/ARTryOnModal';

export default function ProductDetails({ productId, onNavigate }) {
  const { token, user } = useAuth();
  const { t } = useTranslation();
  const { addToCart, wishlistItems, toggleWishlist, addRecentlyViewed, toggleCompare, compareItems } = useCart();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [sentimentSummary, setSentimentSummary] = useState(null);
  const [similar, setSimilar] = useState([]);
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const [show360, setShow360] = useState(false);
  const [showARTryOn, setShowARTryOn] = useState(false);
  const [showVideoDemo, setShowVideoDemo] = useState(false);
  
  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewMedia, setReviewMedia] = useState([]);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [loading, setLoading] = useState(true);

  // Group Buying State
  const [groupBuys, setGroupBuys] = useState([]);
  const [groupBuyError, setGroupBuyError] = useState('');
  const [groupBuySuccess, setGroupBuySuccess] = useState('');

  // Product Q&A State
  const [qaList, setQaList] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [qaError, setQaError] = useState('');
  const [qaSuccess, setQaSuccess] = useState('');
  const [answeringQuestionId, setAnsweringQuestionId] = useState(null);
  const [newAnswerText, setNewAnswerText] = useState('');

  const isWishlisted = product && wishlistItems.some(item => item._id === product._id);
  const isCompared = product && compareItems.some(item => item._id === product._id);

  // Load Group Buy campaigns
  const fetchGroupBuys = async () => {
    try {
      const res = await fetch(`/api/groupbuys/${productId}`);
      const data = await res.json();
      if (data.success) {
        setGroupBuys(data.data);
      }
    } catch (err) {
      console.error('Error fetching group buys:', err);
    }
  };

  // Load Product Q&A
  const fetchQAs = async () => {
    try {
      const res = await fetch(`/api/products/${productId}/qa`);
      const data = await res.json();
      if (data.success) {
        setQaList(data.data);
      }
    } catch (err) {
      console.error('Error fetching Q&As:', err);
    }
  };

  // Load product data
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        // Fetch Product
        const res = await fetch(`/api/products/${productId}`);
        const data = await res.json();
        if (data.success) {
          setProduct(data.data);
          setSelectedImage(data.data.images[0] || '');
          addRecentlyViewed(data.data); // Record recently viewed product
          
          // Fetch Similar Products based on category
          const simRes = await fetch(`/api/products?category=${data.data.category._id}&limit=4`);
          const simData = await simRes.json();
          if (simData.success) {
            // Filter out current product
            setSimilar(simData.data.filter(p => p._id !== data.data._id));
          }
        }

        // Fetch Reviews & Sentiment summary
        const revRes = await fetch(`/api/products/${productId}/reviews`);
        const revData = await revRes.json();
        if (revData.success) {
          setReviews(revData.data);
          setSentimentSummary(revData.summary);
        }
      } catch (err) {
        console.error('Error fetching details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
    fetchGroupBuys();
    fetchQAs();
    // Scroll to top when loading a new product detail page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!token) {
      setReviewError('Please log in to submit a review');
      return;
    }

    if (!newComment.trim()) {
      setReviewError('Comment cannot be empty');
      return;
    }

    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating: newRating, comment: newComment, media: reviewMedia })
      });
      const data = await res.json();

      if (data.success) {
        setReviewSuccess('Review submitted! Sentiment calculated instantly.');
        setNewComment('');
        setReviewMedia([]);
        // Reload reviews
        const revRes = await fetch(`/api/products/${productId}/reviews`);
        const revData = await revRes.json();
        if (revData.success) {
          setReviews(revData.data);
          setSentimentSummary(revData.summary);
        }
      } else {
        setReviewError(data.message);
      }
    } catch (err) {
      setReviewError('Failed to post review');
    }
  };

  const handleSimulateMediaUpload = () => {
    const sampleImages = [
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600',
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600',
      'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600'
    ];
    const randomUrl = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    setReviewMedia(prev => [...prev, randomUrl]);
  };

  const handleCreateGroupBuy = async () => {
    if (!token) {
      setGroupBuyError('Please log in to start a Group Buy campaign.');
      return;
    }
    setGroupBuyError('');
    setGroupBuySuccess('');
    try {
      const res = await fetch('/api/groupbuys/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (data.success) {
        setGroupBuySuccess(data.message || 'Group Buy team started!');
        fetchGroupBuys();
      } else {
        setGroupBuyError(data.message || 'Failed to start Group Buy team.');
      }
    } catch (err) {
      setGroupBuyError('An error occurred. Please try again.');
    }
  };

  const handleJoinGroupBuy = async (id) => {
    if (!token) {
      setGroupBuyError('Please log in to join a Group Buy campaign.');
      return;
    }
    setGroupBuyError('');
    setGroupBuySuccess('');
    try {
      const res = await fetch(`/api/groupbuys/${id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setGroupBuySuccess(data.message || 'Successfully joined the Group Buy team!');
        fetchGroupBuys();
      } else {
        setGroupBuyError(data.message || 'Failed to join Group Buy team.');
      }
    } catch (err) {
      setGroupBuyError('An error occurred. Please try again.');
    }
  };

  const handleGroupBuyCheckout = (groupBuyId) => {
    // 1. Add product to cart with quantity 1
    addToCart(product, 1);
    // 2. Navigate to Checkout page with group buy query parameters
    onNavigate(`checkout?groupBuyId=${groupBuyId}&productId=${product._id}`);
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!token) {
      setQaError('Please log in to ask a question.');
      return;
    }
    if (!newQuestion.trim()) {
      setQaError('Question cannot be empty.');
      return;
    }
    setQaError('');
    setQaSuccess('');
    try {
      const res = await fetch(`/api/products/${productId}/qa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ question: newQuestion })
      });
      const data = await res.json();
      if (data.success) {
        setQaSuccess('Question posted successfully!');
        setNewQuestion('');
        fetchQAs();
      } else {
        setQaError(data.message || 'Failed to post question.');
      }
    } catch (err) {
      setQaError('An error occurred. Please try again.');
    }
  };

  const handleAnswerQuestion = async (e, questionId) => {
    e.preventDefault();
    if (!token) {
      setQaError('Please log in to submit an answer.');
      return;
    }
    if (!newAnswerText.trim()) {
      setQaError('Answer cannot be empty.');
      return;
    }
    setQaError('');
    setQaSuccess('');
    try {
      const res = await fetch(`/api/products/${productId}/qa/${questionId}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: newAnswerText })
      });
      const data = await res.json();
      if (data.success) {
        setQaSuccess('Answer submitted successfully!');
        setNewAnswerText('');
        setAnsweringQuestionId(null);
        fetchQAs();
      } else {
        setQaError(data.message || 'Failed to submit answer.');
      }
    } catch (err) {
      setQaError('An error occurred. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-12 animate-pulse max-w-7xl mx-auto">
        {/* Main Product Layout Shimmer */}
        <div className="flex flex-col md:flex-row gap-10">
          {/* Images Column Shimmer */}
          <div className="flex-1 space-y-4">
            <div className="bg-slate-100 dark:bg-slate-800/80 rounded-3xl aspect-square w-full" />
            <div className="flex gap-3">
              <div className="h-20 w-20 bg-slate-100 dark:bg-slate-800/80 rounded-xl" />
              <div className="h-20 w-20 bg-slate-100 dark:bg-slate-800/80 rounded-xl" />
              <div className="h-20 w-20 bg-slate-100 dark:bg-slate-800/80 rounded-xl" />
            </div>
          </div>

          {/* Configurations Details Shimmer */}
          <div className="flex-1 space-y-6">
            <div className="space-y-2">
              <div className="h-3 w-1/5 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-8 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-4 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-md mt-2" />
            </div>

            {/* Price Box */}
            <div className="py-4 border-y border-slate-100 dark:border-slate-800 space-y-2">
              <div className="h-6 w-1/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            </div>

            {/* Wholesale Box */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 space-y-3">
              <div className="h-4 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="grid grid-cols-3 gap-2">
                <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              </div>
            </div>

            {/* Description lines */}
            <div className="space-y-2 pt-2">
              <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-md" />
            </div>

            {/* Buttons Row */}
            <div className="flex gap-4 pt-4">
              <div className="h-10 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-10 flex-1 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="text-center py-20 text-rose-500 font-semibold">Product not found.</div>;
  }

  // Calculate discount
  const discountPercent = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className="space-y-12">
      {/* Product Presentation Detail */}
      <div className="flex flex-col md:flex-row gap-10">
        {/* Images Columns */}
        <div className="flex-1 space-y-4">
          <div className="bg-slate-100 dark:bg-slate-800 rounded-3xl overflow-hidden aspect-square border border-slate-200/50 dark:border-slate-800 relative">
            {showVideoDemo ? (
              <video 
                src={product.category?.name?.toLowerCase().includes('fashion') || product.category?.name?.toLowerCase().includes('clothing')
                  ? 'https://assets.mixkit.co/videos/preview/mixkit-woman-holding-shopping-bags-while-walking-39932-large.mp4'
                  : 'https://assets.mixkit.co/videos/preview/mixkit-circuit-board-of-a-computer-4573-large.mp4'}
                controls 
                autoPlay 
                loop 
                muted
                className="h-full w-full object-cover"
              />
            ) : (
              <ZoomOnHover 
                src={selectedImage || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=600'} 
                alt={product.name}
              />
            )}
          </div>

          {/* Interactive Feature Actions */}
          <div className="flex flex-wrap gap-2 justify-center py-1">
            <button 
              onClick={() => setShow360(true)}
              className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-755 dark:text-slate-300 text-xs font-extrabold px-4 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700/60 transition cursor-pointer shadow-sm active:scale-95"
            >
              <span>360° View 🔄</span>
            </button>
            <button 
              onClick={() => setShowARTryOn(true)}
              className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-755 dark:text-slate-300 text-xs font-extrabold px-4 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700/60 transition cursor-pointer shadow-sm active:scale-95"
            >
              <span>AR Try-On 👓</span>
            </button>
            <button 
              onClick={() => setShowVideoDemo(!showVideoDemo)}
              className={`flex items-center gap-1.5 text-xs font-extrabold px-4 py-2 rounded-xl border transition cursor-pointer shadow-sm active:scale-95 ${
                showVideoDemo 
                  ? 'bg-violet-600 text-white border-violet-650 hover:bg-violet-750 shadow-md shadow-violet-550/20' 
                  : 'bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-755 dark:text-slate-300 border-slate-200/60 dark:border-slate-700/60'
              }`}
            >
              <span>{showVideoDemo ? 'View Image 🖼️' : 'Watch Video Demo 🎥'}</span>
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 justify-center md:justify-start">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedImage(img);
                    setShowVideoDemo(false);
                  }}
                  className={`h-20 w-20 rounded-xl overflow-hidden border-2 cursor-pointer transition ${selectedImage === img && !showVideoDemo ? 'border-violet-600 shadow-md shadow-violet-500/10' : 'border-transparent'}`}
                >
                  <img src={img} alt="thumbnail" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Configurations Column */}
        <div className="flex-1 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase font-bold text-slate-400">
                {product.category && product.category.name ? product.category.name : 'General'}
              </span>
              {product.vendor && (
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200/50 dark:border-slate-700/50">
                  Sold by: <span className="text-violet-600 dark:text-violet-400 font-extrabold">{product.vendor}</span>
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              {product.name}
            </h1>

            {/* Rating Stars Summary */}
            <div className="flex items-center gap-1.5 mt-3">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{product.rating}</span>
              <span className="text-xs text-slate-400">({product.numReviews} ratings)</span>
            </div>
          </div>

          {/* Pricing Row */}
          <div className="space-y-1.5 py-3 border-y border-slate-100 dark:border-slate-800">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-extrabold text-violet-600 dark:text-violet-400">${product.price.toFixed(2)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <>
                  <span className="text-sm text-slate-400 line-through">${product.compareAtPrice.toFixed(2)}</span>
                  <span className="text-xs font-bold text-red-500">({discountPercent}% OFF)</span>
                </>
              )}
            </div>
            {product.dynamicPricingApplied === 'high-demand' && (
              <p className="text-[10px] font-extrabold text-rose-500 flex items-center gap-1">
                🔥 High Demand (Price adjusted +15% dynamically due to low stock)
              </p>
            )}
            {product.dynamicPricingApplied === 'high-supply' && (
              <p className="text-[10px] font-extrabold text-emerald-500 flex items-center gap-1">
                ⚡ Supply Surplus Discount (-10% high stock reinforcement discount applied)
              </p>
            )}
          </div>

          {/* B2B Wholesale Pricing Table */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              💼 B2B Wholesale Bulk Pricing
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 p-2.5 rounded-xl">
                <p className="text-[10px] font-bold text-slate-400">1 - 10 units</p>
                <p className="font-extrabold text-slate-800 dark:text-white mt-1">${product.price.toFixed(2)}</p>
                <p className="text-[9px] text-slate-400 mt-0.5">Standard Price</p>
              </div>
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 p-2.5 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-violet-600 text-white text-[8px] font-extrabold px-1 rounded-bl">15% OFF</div>
                <p className="text-[10px] font-bold text-slate-400">11 - 50 units</p>
                <p className="font-extrabold text-violet-600 dark:text-violet-400 mt-1">${(product.price * 0.85).toFixed(2)}</p>
                <p className="text-[9px] text-slate-400 mt-0.5">Wholesale Tier</p>
              </div>
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 p-2.5 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-violet-600 text-white text-[8px] font-extrabold px-1 rounded-bl">25% OFF</div>
                <p className="text-[10px] font-bold text-slate-400">51+ units</p>
                <p className="font-extrabold text-violet-600 dark:text-violet-400 mt-1">${(product.price * 0.75).toFixed(2)}</p>
                <p className="text-[9px] text-slate-400 mt-0.5">Wholesale Tier</p>
              </div>
            </div>
            <p className="text-[9px] text-slate-400 italic">Wholesale price is calculated dynamically in the cart and during checkout based on the total quantity of this item.</p>
          </div>

          <p className="text-sm text-slate-500 leading-relaxed dark:text-slate-400">
            {product.description}
          </p>

          {/* AI tags highlight */}
          {product.aiKeywords && product.aiKeywords.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              <div className="flex items-center gap-1 bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-lg text-xs font-bold px-2.5 py-1">
                <Sparkles className="h-3.5 w-3.5" /> AI Specs Highlight:
              </div>
              {product.aiKeywords.map((kw, i) => (
                <span key={i} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold px-2.5 py-1 rounded-lg">
                  {kw}
                </span>
              ))}
            </div>
          )}

          {/* Inventory Availability check */}
          <div className="flex items-center gap-2">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              {product.stock > 0 ? `In Stock (${product.stock} units available)` : 'Temporarily Out of Stock'}
            </span>
          </div>

          {/* Cart & Actions Row */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4 pt-3">
              {/* Qty Selector */}
              <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-1 font-bold text-slate-600 dark:text-slate-300 hover:opacity-80 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 font-semibold text-sm dark:text-white" aria-live="polite" aria-label={`Quantity: ${quantity}`}>{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="px-3 py-1 font-bold text-slate-600 dark:text-slate-300 hover:opacity-80 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                onClick={() => addToCart(product, quantity)}
                className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl py-2.5 font-bold transition cursor-pointer shadow-lg shadow-violet-500/10"
                aria-label={`Add ${quantity} of ${product.name} to cart`}
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                {t('addToCart')}
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => toggleWishlist(product)}
                className={`p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition ${
                  isWishlisted ? 'text-rose-500 bg-rose-500/5 border-rose-500' : 'text-slate-400'
                }`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={isWishlisted}
              >
                <Heart className="h-5 w-5 fill-current" />
              </button>

              {/* Compare Button */}
              <button
                onClick={() => toggleCompare(product)}
                className={`p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition ${
                  isCompared ? 'text-violet-600 bg-violet-600/5 border-violet-500' : 'text-slate-400'
                }`}
                title="Compare spec parameters"
                aria-label="Compare specifications parameters"
                aria-pressed={isCompared}
              >
                <GitCompare className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* AI Sentiment review summarizer */}
      {sentimentSummary && sentimentSummary.total > 0 && (
        <section className="bg-slate-50 dark:bg-slate-900/40 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-600" />
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">
              {t('reviewsSentiment')}
            </h3>
          </div>
          <p className="text-xs text-slate-400">AI automatically scans reviews to calculate customer feelings breakdown:</p>
          <div className="space-y-3 max-w-xl">
            {/* Positive */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-emerald-600">Positive Comments</span>
                <span className="text-slate-600 dark:text-slate-300">
                  {Math.round((sentimentSummary.positive / sentimentSummary.total) * 100)}% ({sentimentSummary.positive})
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(sentimentSummary.positive / sentimentSummary.total) * 100}%` }}
                ></div>
              </div>
            </div>
            {/* Neutral */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-amber-500">Neutral Comments</span>
                <span className="text-slate-600 dark:text-slate-300">
                  {Math.round((sentimentSummary.neutral / sentimentSummary.total) * 100)}% ({sentimentSummary.neutral})
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(sentimentSummary.neutral / sentimentSummary.total) * 100}%` }}
                ></div>
              </div>
            </div>
            {/* Negative */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-rose-500">Critical / Negative Comments</span>
                <span className="text-slate-600 dark:text-slate-300">
                  {Math.round((sentimentSummary.negative / sentimentSummary.total) * 100)}% ({sentimentSummary.negative})
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="bg-rose-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(sentimentSummary.negative / sentimentSummary.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Group Buying Panel */}
      <section className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h3 className="font-extrabold text-xl text-white flex items-center gap-2">
              <Users className="h-6 w-6 text-violet-400 animate-pulse" /> Group Buying: Team Up & Save 20%
            </h3>
            <p className="text-xs text-slate-400">
              Form or join a team of 5 to unlock a 20% discount on this product.
            </p>
          </div>
          <button
            onClick={handleCreateGroupBuy}
            className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-lg shadow-violet-550/20 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Start New Team
          </button>
        </div>

        {groupBuyError && (
          <div className="p-3.5 bg-rose-500/10 text-rose-400 rounded-xl text-xs font-bold flex gap-1.5 border border-rose-500/20 animate-bounce">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" /> {groupBuyError}
          </div>
        )}
        {groupBuySuccess && (
          <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-xl text-xs font-bold flex gap-1.5 border border-emerald-500/20">
            <Check className="h-4.5 w-4.5 shrink-0" /> {groupBuySuccess}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groupBuys.length === 0 ? (
            <div className="col-span-full text-center py-8 bg-slate-800/40 border border-dashed border-slate-800 rounded-2xl">
              <p className="text-sm text-slate-450">
                No active group buy teams for this product.
              </p>
              <button
                onClick={handleCreateGroupBuy}
                className="mt-2 text-xs font-bold text-violet-400 hover:underline cursor-pointer"
              >
                Be the first to start a team!
              </button>
            </div>
          ) : (
            groupBuys.map((room) => {
              const userInRoom = room.members.some(member => member.user.toString() === user?._id || (user && member.user.toString() === user.id));
              const isCompleted = room.status === 'completed' || room.members.length >= 5;
              return (
                <div
                  key={room._id}
                  className="bg-slate-800/50 border border-slate-800 p-4.5 rounded-2xl flex flex-col justify-between gap-4 hover:border-violet-500/30 transition duration-300"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-300 truncate max-w-[65%]">
                        Team by {room.creatorName}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
                        isCompleted
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-550/20'
                          : 'bg-violet-500/10 text-violet-400 border-violet-550/20'
                      }`}>
                        {room.members.length}/5 Joined
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="bg-violet-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${(room.members.length / 5) * 100}%` }}
                      ></div>
                    </div>

                    <div className="text-[10px] text-slate-450">
                      Ends in: {new Date(room.expiryDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {userInRoom ? (
                      <button
                        onClick={() => handleGroupBuyCheckout(room._id)}
                        className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-xl transition shadow-md shadow-emerald-500/10 cursor-pointer"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" /> Checkout (${(product.price * 0.8).toFixed(2)})
                      </button>
                    ) : isCompleted ? (
                      <span className="w-full text-center text-xs font-bold text-slate-500 bg-slate-800/80 py-2 rounded-xl border border-slate-800">
                        Team Full
                      </span>
                    ) : (
                      <button
                        onClick={() => handleJoinGroupBuy(room._id)}
                        className="w-full bg-violet-650 hover:bg-violet-750 text-white text-xs font-bold py-2 rounded-xl transition shadow-md shadow-violet-500/10 cursor-pointer"
                      >
                        Join Team
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Community Q&A Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <HelpCircle className="h-6 w-6 text-violet-600" />
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">
              Community Q&A Forum
            </h3>
            <p className="text-xs text-slate-450">
              Have questions about this item? Ask our community!
            </p>
          </div>
        </div>

        {qaError && (
          <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold flex gap-1.5 border border-rose-500/20">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" /> {qaError}
          </div>
        )}
        {qaSuccess && (
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl text-xs font-bold border border-emerald-500/20">
            {qaSuccess}
          </div>
        )}

        {/* Ask Question Form */}
        <form onSubmit={handleAskQuestion} className="flex gap-2">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Ask a question about this product..."
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
          />
          <button
            type="submit"
            className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-5 py-2.5 text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-md shadow-violet-500/10"
          >
            <Send className="h-3.5 w-3.5" /> Ask
          </button>
        </form>

        {/* Q&A List */}
        <div className="space-y-4">
          {qaList.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse">
              No questions asked yet. Be the first to ask!
            </p>
          ) : (
            qaList.map((qa) => (
              <div
                key={qa._id}
                className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-4.5 rounded-2xl space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="font-extrabold text-sm text-slate-850 dark:text-slate-100 flex items-center gap-1.5">
                      <span className="text-violet-600 font-black">Q:</span> {qa.question}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">
                      by {qa.userName}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-450 pl-4.5">
                    Asked on {new Date(qa.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Answers list */}
                {qa.answers && qa.answers.length > 0 && (
                  <div className="pl-4.5 border-l-2 border-slate-200 dark:border-slate-800 space-y-3.5">
                    {qa.answers.map((ans, idx) => (
                      <div key={idx} className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-705 dark:text-slate-300">
                            {ans.userName}
                          </span>
                          {ans.isStaff && (
                            <span className="bg-violet-650/10 text-violet-650 dark:text-violet-400 text-[8px] font-extrabold px-1.5 py-0.5 rounded border border-violet-600/20 flex items-center gap-0.5 uppercase tracking-wider">
                              <Sparkles className="h-2.5 w-2.5" /> Staff
                            </span>
                          )}
                          <span className="text-[9px] text-slate-400 ml-auto font-medium">
                            {new Date(ans.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-relaxed">
                          {ans.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Answer input */}
                <div className="pl-4.5">
                  {answeringQuestionId === qa._id ? (
                    <form
                      onSubmit={(e) => handleAnswerQuestion(e, qa._id)}
                      className="flex gap-2 mt-2"
                    >
                      <input
                        type="text"
                        value={newAnswerText}
                        onChange={(e) => setNewAnswerText(e.target.value)}
                        placeholder="Write your answer..."
                        className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                      />
                      <button
                        type="submit"
                        className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg px-3.5 py-1.5 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        Submit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAnsweringQuestionId(null);
                          setNewAnswerText('');
                        }}
                        className="text-slate-400 hover:text-slate-500 text-xs font-bold px-2 py-1 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      onClick={() => setAnsweringQuestionId(qa._id)}
                      className="text-xs text-violet-600 hover:text-violet-750 dark:text-violet-400 dark:hover:text-violet-300 font-bold flex items-center gap-1 mt-1 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Answer this question
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Review list & Writing section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Write review */}
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-1">
            <MessageSquare className="h-5 w-5" /> Write a Review
          </h3>
          <form onSubmit={handleReviewSubmit} className="space-y-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl">
            {reviewError && <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold flex gap-1.5"><AlertCircle className="h-4.5 w-4.5" />{reviewError}</div>}
            {reviewSuccess && <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl text-xs font-bold">{reviewSuccess}</div>}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400">Rating</label>
              <select
                value={newRating}
                onChange={(e) => setNewRating(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 outline-none dark:text-white"
              >
                <option value="5">5 Stars (Excellent)</option>
                <option value="4">4 Stars (Good)</option>
                <option value="3">3 Stars (Average)</option>
                <option value="2">2 Stars (Bad)</option>
                <option value="1">1 Star (Terrible)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400">Comment</label>
              <textarea
                rows="4"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your experience (AI will scan comment for sentiment checks)..."
                className="w-full bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
              ></textarea>
            </div>

            {/* Review media attachment */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400">Review Photos / Videos</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {reviewMedia.map((url, i) => (
                  <div key={i} className="h-10 w-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 relative group shrink-0">
                    <img src={url} alt="upload thumbnail" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setReviewMedia(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[8px] font-bold transition cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSimulateMediaUpload}
                className="w-full bg-slate-100 dark:bg-slate-850 text-slate-650 dark:text-slate-300 border border-dashed border-slate-200 dark:border-slate-750 hover:opacity-80 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Simulate Media Upload 📸
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl py-2 text-xs font-bold transition cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </div>

        {/* Review Lists */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">Customer Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No reviews written for this product yet. Be the first to share your experience!
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev._id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4.5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm dark:text-white">{rev.userName}</span>
                      {rev.isVerifiedPurchase && (
                        <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-550/20 px-2 py-0.5 rounded-lg text-[9px] font-bold flex items-center gap-0.5">
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Stars */}
                    <div className="flex items-center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200 dark:text-slate-800'}`} 
                        />
                      ))}
                    </div>

                    {/* AI Sentiment badge */}
                    <span className={`text-[9px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-lg border ${
                      rev.sentiment === 'positive' 
                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' 
                        : rev.sentiment === 'negative'
                          ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                    }`}>
                      AI: {rev.sentiment}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                    {rev.comment}
                  </p>

                  {/* Review media files gallery */}
                  {rev.media && rev.media.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {rev.media.map((imgUrl, i) => (
                        <div 
                          key={i}
                          onClick={() => setLightboxImage(imgUrl)}
                          className="h-14 w-14 rounded-xl overflow-hidden cursor-zoom-in border border-slate-200 dark:border-slate-800 hover:scale-105 transition shrink-0"
                        >
                          <img src={imgUrl} alt="review attachment" className="h-full w-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Similar Products You Might Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similar.map((prod) => (
              <ProductCard key={prod._id} product={prod} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
      {/* Photo Lightbox Modal */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 cursor-zoom-out animate-fadeIn"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="lightbox full screen zoom" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
            <button 
              onClick={() => setLightboxImage(null)}
              className="absolute -top-12 right-0 bg-slate-800/80 hover:bg-slate-800 text-white rounded-full p-2 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {show360 && (
        <Product360Viewer 
          src={selectedImage || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=600'} 
          alt={product.name}
          onClose={() => setShow360(false)}
        />
      )}

      {showARTryOn && (
        <ARTryOnModal 
          category={product.category?.name || 'Tech'}
          onClose={() => setShowARTryOn(false)}
        />
      )}
    </div>
  );
}
