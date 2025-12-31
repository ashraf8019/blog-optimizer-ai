# BeyondChats Blog Viewer - React Frontend

A professional, modern React application for viewing and comparing blog articles with AI-optimized content.

## 🌟 Features

### Article List View
- **Responsive Grid Layout** - Beautiful card-based design that adapts to mobile, tablet, and desktop
- **Article Cards** - Each card displays title, excerpt, author, date, and thumbnail
- **AI-Optimized Badges** - Visual indicators showing which articles have been enhanced by AI
- **Search Functionality** - Real-time search across all articles
- **Filter Options** - Toggle to show only AI-optimized articles
- **Pagination** - Navigate through large collections of articles

### Article Detail View
- **Version Toggle** - Switch between original and AI-optimized content with one click
- **Rich Markdown Rendering** - Beautiful typography with syntax highlighting for code blocks
- **Metadata Display** - Author, date, source links, and optimization info
- **References** - Citations from articles used for AI optimization
- **Responsive Reading** - Optimized for comfortable reading on any device

### Comparison View
- **Side-by-Side Layout** - Compare original and optimized versions simultaneously
- **Visual Differentiation** - Highlighted optimized version with distinctive styling
- **Scrollable Panels** - Independent scrolling for each version
- **Key Improvements** - List of enhancements made by AI optimization

### UI/UX Features
- **Dark Mode** - Full dark mode support with system preference detection
- **Smooth Animations** - Elegant transitions and hover effects
- **Loading States** - Beautiful loading spinners while fetching data
- **Error Handling** - User-friendly error messages with retry options
- **Responsive Design** - Fully responsive on all screen sizes
- **Accessible** - WCAG compliant with proper ARIA labels

## 🛠️ Tech Stack

- **React 18** - Latest React with hooks and functional components
- **Vite** - Lightning-fast build tool and dev server
- **React Router 6** - Client-side routing and navigation
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework
- **React Markdown** - Markdown rendering with GitHub-flavored markdown
- **React Syntax Highlighter** - Code syntax highlighting
- **Lucide React** - Beautiful icon set
- **date-fns** - Modern date formatting library

## 📁 Project Structure

```
client/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── ArticleCard.jsx       # Article card component
│   │   ├── ErrorMessage.jsx      # Error display component
│   │   ├── Layout.jsx            # Main layout with navigation
│   │   ├── LoadingSpinner.jsx    # Loading indicator
│   │   └── MarkdownRenderer.jsx  # Markdown content renderer
│   ├── contexts/
│   │   └── DarkModeContext.jsx   # Dark mode state management
│   ├── pages/
│   │   ├── ArticleDetail.jsx     # Article detail view
│   │   ├── ComparisonView.jsx    # Side-by-side comparison
│   │   └── Home.jsx              # Article list/home page
│   ├── services/
│   │   └── api.js                # API service layer
│   ├── App.jsx                   # Main App component
│   ├── main.jsx                  # Entry point
│   └── index.css                 # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:3000`

### Installation

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Open in browser:**
   ```
   http://localhost:5173
   ```

## 📦 Available Scripts

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:3000/api
```

### API Proxy

The Vite development server proxies API requests to avoid CORS issues:

```javascript
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true
  }
}
```

## 🎨 Customization

### Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      }
    }
  }
}
```

### Typography

The app uses `@tailwindcss/typography` for beautiful article rendering. Customize in `tailwind.config.js`.

### Dark Mode

Dark mode is implemented using Tailwind's `dark:` variant and persists user preference in localStorage.

## 🌐 API Integration

The app connects to your backend API with the following endpoints:

```
GET  /api/articles              # Fetch all articles (with pagination)
GET  /api/articles/:id          # Fetch single article
GET  /api/articles/search?q=    # Search articles
GET  /api/articles/oldest       # Fetch oldest articles
```

## 📱 Responsive Breakpoints

```
sm:  640px   # Mobile landscape
md:  768px   # Tablets
lg:  1024px  # Desktops
xl:  1280px  # Large desktops
```

## 🎯 Key Components

### ArticleCard
Displays article preview with thumbnail, title, excerpt, and metadata. Shows AI-optimized badge if applicable.

### Layout
Provides consistent navigation header with dark mode toggle and responsive design.

### MarkdownRenderer
Renders markdown content with:
- Syntax highlighting for code blocks
- Custom styled headings, lists, and blockquotes
- External link handling
- Dark mode support

### DarkModeContext
Global state management for dark mode with localStorage persistence.

## 🚦 Loading & Error States

The app provides excellent UX with:

- **Loading Spinners** - Shown while fetching data
- **Error Messages** - User-friendly error displays with retry buttons
- **Empty States** - Helpful messages when no content is available
- **404 Handling** - Graceful handling of missing articles

## 🎨 Dark Mode

Dark mode is fully supported:

- **Auto-detection** - Respects system preference
- **Manual Toggle** - User can override with button in header
- **Persisted** - Choice saved in localStorage
- **Complete Coverage** - All components and pages support dark mode

## 📊 Performance

- **Code Splitting** - Automatic with React Router
- **Lazy Loading** - Images load on demand
- **Optimized Builds** - Vite produces highly optimized production builds
- **Fast Dev Server** - Instant HMR (Hot Module Replacement)

## 🔍 Search & Filter

- **Real-time Search** - Search across article titles and content
- **Filter by Optimization** - Toggle to show only AI-optimized articles
- **Debounced Input** - Prevents excessive API calls

## 📖 Usage Examples

### Viewing Articles

1. Browse articles on the home page
2. Click any card to view full article
3. Use the search bar to find specific topics

### Comparing Versions

1. Look for articles with "AI Optimized" badge
2. Click the article to view details
3. Toggle between "Original" and "Optimized" versions
4. Click "Compare" to see side-by-side view

### Dark Mode

Click the moon/sun icon in the header to toggle dark mode.

## 🐛 Troubleshooting

### API Connection Issues

**Problem:** Can't connect to backend API

**Solution:**
1. Ensure backend server is running on port 3000
2. Check `.env` file has correct API URL
3. Verify proxy configuration in `vite.config.js`

### Build Errors

**Problem:** Build fails with module errors

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Styling Issues

**Problem:** Tailwind classes not working

**Solution:**
```bash
# Rebuild Tailwind
npm run build
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized build in the `dist` folder.

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd client
vercel
```

### Deploy to Netlify

```bash
# Build
npm run build

# Upload dist folder to Netlify
```

### Environment Variables in Production

Set these in your hosting platform:
- `VITE_API_URL` - Your production API URL

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Router](https://reactrouter.com)

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions:
1. Check this README
2. Review the code comments
3. Check browser console for errors

---

## 🎉 You're Ready!

Start the development server and explore the beautiful blog viewer:

```bash
cd client
npm install
npm run dev
```

Visit `http://localhost:5173` and enjoy! 🚀
