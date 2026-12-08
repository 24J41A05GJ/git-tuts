# Deployment Guide

This guide walks you through deploying the e-commerce system to production.

---

## 1. Database Deployment (MongoDB Atlas)

1. Sign in to your [MongoDB Atlas account](https://www.mongodb.com/cloud/atlas).
2. Create a new Shared Cluster.
3. Add a Database User with read/write privileges and record the credentials.
4. Set IP Access Control: Add `0.0.0.0/0` to allow access from hosting servers (Render/Vercel).
5. Copy the connection URI:
   `mongodb+srv://<username>:<password>@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority`

---

## 2. Backend Deployment (Render)

1. Connect your GitHub repository to [Render](https://render.com).
2. Create a new **Web Service**.
3. Select the repository containing your e-commerce project.
4. Configure these fields:
   - **Root Directory**: `ecommerce/backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click **Advanced** and set Environment Variables:
   - `PORT=5000`
   - `NODE_ENV=production`
   - `MONGODB_URI`= *(your MongoDB Atlas connection URI)*
   - `JWT_SECRET`= *(a secure production key)*
6. Deploy the web service. Render will supply a public URL (e.g. `https://ecommerce-backend.onrender.com`).

---

## 3. Frontend Client Deployment (Vercel)

1. Connect your GitHub account to [Vercel](https://vercel.com).
2. Click **Add New Project**.
3. Select your e-commerce repository.
4. Set configurations:
   - **Root Directory**: `ecommerce/frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Configure environment proxy overrides. In your source code we use relative paths `/api` proxied to port 5000 in Vite config. For deployment, write a `vercel.json` routing redirects file in your frontend root:
   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://ecommerce-backend.onrender.com/api/$1" }
     ]
   }
   ```
6. Click **Deploy**.
