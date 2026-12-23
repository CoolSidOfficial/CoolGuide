# 🚀 CoolGuide

CoolGuide is a modern web platform designed to help users **discover the best electronics products** through guides, search, and categorized browsing.  
The goal of this project is to simplify the process of choosing electronics by providing structured information and an easy-to-use interface.

---

## 📌 Features

- 🔎 **Search Electronics** – Quickly search for electronics products.
- 📚 **Product Guides** – Learn about devices before purchasing.
- 📂 **Category Browsing** – Explore products by category:
  - Laptops
  - Smartphones
  - TVs
  - Headphones
  - Refrigerators
  - Air Conditioners
- 📱 **Responsive Design** – Works on mobile, tablet, and desktop.
- 🎨 **Clean UI** – Built with a modern interface.

---
## 🔗 Project Repositories

CoolGuide is built using multiple repositories for different services.

### 🌐 CoolGuide Backend
Main backend API that powers the CoolGuide platform.

Repository:  
https://github.com/CoolSidOfficial/coolguide_backend

---

### 💬 Forums Frontend
Frontend interface for the community discussion forums.

Repository:  
https://github.com/CoolSidOfficial/FORUMS

---

### 🛠 Forums Backend
Backend API for handling forum posts, users, and discussions.

Repository:  
https://github.com/CoolSidOfficial/forums-backend

---

### ⚡ Forums Chat Backend
Real-time chat backend for forum messaging.

Repository:  
https://github.com/CoolSidOfficial/coolforums-chatbackend

## 🛠️ Tech Stack

- **Next.js 16** (App Router, Turbopack) · **React 18** · **JavaScript**
- **Tailwind CSS 3** with design tokens in `src/app/globals.css`
- **MDX** (`@next/mdx`) for buying guides · **lucide-react** icons
- Recommendations from the FastAPI recommender (`POST /recommend`)

---

## 📂 Project Structure

```
src/
├── app/                      # routes (App Router)
│   ├── page.js               # home
│   ├── glider/               # Discover: category picker
│   ├── category/[category]/  # Discover flow + filterOptions.js (questions)
│   ├── compare/              # side-by-side comparison
│   ├── profile/              # device-local buying profile
│   ├── buying-guide/         # guide index + [category]/posts/*.mdx
│   └── about, contact, privacy, sitemap.js, robots.js, not-found.js
├── components/               # layout, ui, product, glider, compare, home …
├── lib/
│   ├── categories.js         # single source of truth for categories
│   ├── guides.js             # guide metadata
│   ├── recommender.js        # API client, normalisation, answer matching
│   ├── storage.js, profile.js# localStorage-backed profile hooks
│   └── site.js               # URLs and constants
└── mdx-components.js
```

Adding a guide: add the `.mdx` file, a loader in `posts/index.js`, and an entry in `lib/guides.js`.

---

## 🔌 Backend requirements (not yet implemented)

The frontend is honest about what the backend supports today. These would unlock more:

- **CORS**: the recommender only allows `https://coolguide.live`. Add `https://www.coolguide.live` (if served) and `http://localhost:3000` for development.
- **`POST /contact`** returns 404. The contact form detects this and offers an email fallback; add the endpoint to receive messages.
- **Option values**: some Glider answers don't match catalogue values (e.g. `30k-50k INR` vs `Below 50k INR`, `Basic (Web, Docs, Videos)` vs `Basic (Light Usage)`), so matches look weaker than they are. Align `filterOptions.js` with the catalogue.
- **Catalogue gaps**: TV, printer and drone records lack `name`/`id`/`product_link`; the air-conditioner records use air-purifier fields. Images and prices aren't provided — the UI omits them rather than inventing them.
- **Product search**: there is no search endpoint, so Compare can only add products from results/shortlist. A `GET /products?q=` would enable catalogue-wide search.
- **Profile page without login**: `/profile` needs `GET /api/users/:username/{available,posts,comments}` from `forums-backend` (set `NEXT_PUBLIC_FORUM_API` to use another server). The username is only kept in the browser and is **not reserved**; sign-in has to create it. Replace `useAccount()` with the signed-in user when login is added. Rewards need a referral backend.
- **Synced buying profile**: the profile lives in `localStorage`. Syncing across devices needs auth shared with the forum service plus profile endpoints (get/put/delete preferences, shortlist, comparisons). Recommendation ranking using profile weights would also need backend support.

---

## ⚙️ Installation

Clone the repository:

```bash
git clone https://github.com/yourusername/coolguide.git

For questions or suggestions:

Email: siddhantjainmvm@gmail.com