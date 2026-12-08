import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 mt-16 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-extrabold text-lg mb-3 tracking-wider text-cyan-400">BOLD Z</h3>
            <p className="text-sm">Experience the future of smart e-commerce. AI personalized recommendations, chatbot advisors, voice search, and seamless checkouts.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Shop Categories</h4>
            <ul className="text-sm space-y-2">
              <li><a href="#shop" className="hover:text-white transition">Electronics</a></li>
              <li><a href="#shop" className="hover:text-white transition">Fashion Outerwear</a></li>
              <li><a href="#shop" className="hover:text-white transition">Home & Kitchen</a></li>
              <li><a href="#shop" className="hover:text-white transition">Fitness & Gym Gear</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Support</h4>
            <ul className="text-sm space-y-2">
              <li><a href="#profile" className="hover:text-white transition">My Profile</a></li>
              <li><a href="#cart" className="hover:text-white transition">Shopping Cart</a></li>
              <li><a href="#orders" className="hover:text-white transition">Order Tracking</a></li>
              <li><a href="#privacy" className="hover:text-white transition">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Contact</h4>
            <p className="text-sm">support@boldz.store</p>
            <p className="text-sm mt-2">123 Innovation Way, Tech City, CA 94016</p>
          </div>
        </div>
        <hr className="border-slate-800 my-8" />
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs">
          <span>&copy; {new Date().getFullYear()} BOLD Z Store. All rights reserved.</span>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <span>Powered by Gemini AI</span>
            <span>Secure SSL encryption</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
