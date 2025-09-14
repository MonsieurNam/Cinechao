/** @type {import('tailwindcss').Config} */
export default {
	darkMode: ["class"], // Giữ format array từ current branch (tương thích với shadcn/ui)
	content: [
	  // Merge cả hai content patterns để cover hết các file
	  "./index.html", // Từ incoming - cần thiết cho Vite
	  "./pages/**/*.{ts,tsx}",
	  "./components/**/*.{ts,tsx}",
	  "./app/**/*.{ts,tsx}",
	  "./src/**/*.{js,ts,jsx,tsx}", // Merge format từ incoming
	],
	prefix: "",
	theme: {
	  container: {
		center: true,
		padding: '2rem',
		screens: {
		  '2xl': '1400px'
		}
	  },
	  extend: {
		// Merge animations từ incoming
		keyframes: {
		  fadeIn: {
			'0%': { opacity: '0', transform: 'translateY(20px)' },
			'100%': { opacity: '1', transform: 'translateY(0)' },
		  },
		},
		animation: {
		  'fade-in': 'fadeIn 0.6s ease-out forwards',
		},
		colors: {
		  // Merge bộ màu orange - ưu tiên current nhưng bổ sung từ incoming
		  orange: {
			'50': '#FFF8F0', // Giữ từ current
			'100': '#FFEDD5',
			'200': '#FED7AA',
			'300': '#FDBA74',
			'400': '#FB923C',
			'500': '#F97316', // Current, tương đương incoming #FF8900
			'600': '#EA580C',
			'700': '#C2410C',
			'800': '#9A3412',
			'900': '#7C2D12'
		  },
		  // Merge bộ màu red (giữ từ current)
		  red: {
			'50': '#FEF2F2',
			'100': '#FEE2E2',
			'200': '#FECACA',
			'300': '#FCA5A5',
			'400': '#F87171',
			'500': '#EF4444',
			'600': '#DC2626',
			'700': '#B91C1C',
			'800': '#991B1B',
			'900': '#7F1D1D'
		  },
		  // Merge bộ màu gray - ưu tiên current
		  gray: {
			'50': '#F8FAFC', // Current
			'100': '#F1F5F9',
			'200': '#E2E8F0',
			'300': '#CBD5E1',
			'400': '#94A3B8',
			'500': '#64748B',
			'600': '#475569',
			'700': '#334155',
			'800': '#1E293B',
			'900': '#0F172A'
		  },
		  // Thêm semantic colors từ incoming
		  danger: {
			light: '#E74C3C',
			DEFAULT: '#E74C3C',
			dark: '#F88379',
		  },
		  success: {
			light: '#27AE60',
			DEFAULT: '#27AE60',
			dark: '#66E396',
		  },
		  warning: {
			light: '#FFC107',
			DEFAULT: '#FFC107',
			dark: '#FFD580',
		  },
		  info: {
			light: '#3498DB',
			DEFAULT: '#3498DB',
			dark: '#70A1FF',
		  },
		  // Giữ nguyên CSS variables từ current (cần thiết cho shadcn/ui)
		  border: 'hsl(var(--border))',
		  input: 'hsl(var(--input))',
		  ring: 'hsl(var(--ring))',
		  background: 'hsl(var(--background))',
		  foreground: 'hsl(var(--foreground))',
		  primary: {
			DEFAULT: 'hsl(var(--primary))',
			foreground: 'hsl(var(--primary-foreground))'
		  },
		  secondary: {
			DEFAULT: 'hsl(var(--secondary))',
			foreground: 'hsl(var(--secondary-foreground))'
		  },
		  destructive: {
			DEFAULT: 'hsl(var(--destructive))',
			foreground: 'hsl(var(--destructive-foreground))'
		  },
		  muted: {
			DEFAULT: 'hsl(var(--muted))',
			foreground: 'hsl(var(--muted-foreground))'
		  },
		  accent: {
			DEFAULT: 'hsl(var(--accent))',
			foreground: 'hsl(var(--accent-foreground))'
		  },
		  popover: {
			DEFAULT: 'hsl(var(--popover))',
			foreground: 'hsl(var(--popover-foreground))'
		  },
		  card: {
			DEFAULT: 'hsl(var(--card))',
			foreground: 'hsl(var(--card-foreground))'
		  },
		  sidebar: {
			DEFAULT: 'hsl(var(--sidebar-background))',
			foreground: 'hsl(var(--sidebar-foreground))',
			primary: 'hsl(var(--sidebar-primary))',
			'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
			accent: 'hsl(var(--sidebar-accent))',
			'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
			border: 'hsl(var(--sidebar-border))',
			ring: 'hsl(var(--sidebar-ring))'
		  }
		},
		fontFamily: {
		  // Merge font families - giữ current và bổ sung mono từ incoming
		  title: [
			'Montserrat',
			'Oswald', 
			'Poppins',
			'Arial',
			'sans-serif'
		  ],
		  body: [
			'Roboto',
			'Open Sans',
			'Nunito', 
			'Arial',
			'sans-serif'
		  ],
		  // Giữ các shorthand từ current
		  montserrat: [
			'Montserrat',
			'sans-serif'
		  ],
		  roboto: [
			'Roboto',
			'sans-serif'
		  ],
		  // Thêm mono từ incoming
		  mono: ['Fira Mono', 'JetBrains Mono', 'monospace'],
		},
		borderRadius: {
		  lg: 'var(--radius)',
		  md: 'calc(var(--radius) - 2px)',
		  sm: 'calc(var(--radius) - 4px)'
		}
	  }
	},
	plugins: [],
  };