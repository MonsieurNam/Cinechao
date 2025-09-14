# 🎬 CineChao - Cinema Management System

A modern cinema management system built with React, TypeScript, and Vite. This application provides comprehensive tools for managing cinema operations including movie scheduling, seat booking, and administrative functions.

## ✨ Features

- 🎭 **Movie Management**: Add, edit, and manage movie listings
- 🎫 **Booking System**: Interactive seat selection and reservation
- 👥 **User Management**: Customer and staff account management
- 📊 **Analytics Dashboard**: Revenue and performance tracking
- 🎨 **Modern UI**: Responsive design with Tailwind CSS
- 🔐 **Role-based Access**: Admin, employee, and customer roles
- 📱 **Mobile Friendly**: Works seamlessly on all devices

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: React Icons
- **Routing**: React Router DOM
- **State Management**: Context API / Redux (if applicable)
- **Development**: ESLint + Prettier

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js (version 16 or higher)
- npm or yarn package manager
- Git

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd movie-theater
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env file with your configuration
   ```

4. **Start development server**

   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 📁 Project Structure

```
movie-theater/
├── public/                 # Static assets
├── src/
│   ├── app/               # Application core
│   │   ├── routes/        # Route configurations
│   │   └── store/         # State management
│   ├── assets/            # Images, icons, fonts
│   ├── components/        # Reusable UI components
│   │   ├── ui/           # Base UI components
│   │   └── common/       # Common components
│   ├── layouts/          # Page layouts
│   ├── pages/            # Page components
│   │   ├── admin/        # Admin panel pages
│   │   ├── guest/        # Public pages
│   │   └── employee/     # Employee panel pages
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Utility functions
│   ├── types/            # TypeScript type definitions
│   └── styles/           # Global styles
├── tailwind.config.js    # Tailwind configuration
├── vite.config.ts        # Vite configuration
└── package.json
```

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run type-check` - Run TypeScript compiler check

## 🔧 Configuration

### ESLint Setup

For production applications, we recommend updating the ESLint configuration for type-aware lint rules:

```js
export default tseslint.config({
  extends: [
    ...tseslint.configs.recommendedTypeChecked,
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
  ],
  languageOptions: {
    parserOptions: {
      project: ["./tsconfig.node.json", "./tsconfig.app.json"],
      tsconfigRootDir: import.meta.dirname,
    },
  },
});
```

### Tailwind CSS

The project uses Tailwind CSS with custom theme configuration. You can modify the theme in `tailwind.config.js`:

```js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: "#f97316", // Orange theme
        secondary: "#1f2937",
      },
      fontFamily: {
        montserrat: ["Montserrat", "sans-serif"],
        roboto: ["Roboto", "sans-serif"],
      },
    },
  },
};
```

## 🌐 Routes

- `/` - Landing page
- `/login` - User authentication
- `/movies` - Movie listings
- `/booking` - Seat selection and booking
- `/app/admin/*` - Admin dashboard
- `/app/employee/*` - Employee panel

## 🎨 Design System

The application follows a consistent design system with:

- **Primary Color**: Orange (#f97316)
- **Typography**: Montserrat for headings, Roboto for body text
- **Spacing**: 8px grid system
- **Border Radius**: Consistent rounded corners
- **Shadows**: Subtle elevation system

## 🚀 Deployment

1. **Build the project**

   ```bash
   npm run build
   ```

2. **Deploy to your preferred platform**
   - Vercel: `vercel --prod`
   - Netlify: Drag and drop `dist` folder
   - GitHub Pages: Configure GitHub Actions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Development Team

- **Frontend**: React + TypeScript + Tailwind CSS
- **Architecture**: Component-based with modern React patterns
- **Code Quality**: ESLint + Prettier + TypeScript strict mode

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page
2. Create a new issue with detailed description
3. Contact the development team

---

Made with ❤️ by the CineChao Development Team
