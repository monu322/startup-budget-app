# ADL Robotics Budget Dashboard - Next.js

A modern, interactive financial dashboard built with Next.js 15, TypeScript, and Tailwind CSS for visualizing ADL Robotics' prototype budget and runway planning for the ADL DutyBot project.

## 🚀 Features

- **Interactive Budget Visualization**: Pie chart, stacked bar chart, and runway line chart
- **Multi-Currency Support**: Toggle between INR (₹ Crores) and USD ($ Millions) with real-time conversion
- **Adjustable Parameters**: Modify funding amount and timeline (6-24 months)
- **Real-time Calculations**: Automatic updates of burn rate and runway projections
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Modern Tech Stack**: Built with Next.js 15, TypeScript, Tailwind CSS, and Chart.js

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Chart.js with react-chartjs-2
- **Fonts**: Inter (Google Fonts)
- **Deployment**: Vercel-ready

## 📊 Budget Overview

**Total Budget**: ₹3.70 Crores (~$4.46 Million USD)

### Budget Categories:

1. **Team & Salaries**: ₹1.4 Cr (37.8%)
2. **Prototype Hardware**: ₹0.6 Cr (16.2%)
3. **Fabrication Lab**: ₹0.5 Cr (13.5%)
4. **AI Training & Data Ops**: ₹0.35 Cr (9.5%)
5. **Pilot Deployment**: ₹0.28 Cr (7.6%)
6. **Legal & Compliance**: ₹0.22 Cr (5.9%)
7. **Cloud & Fleet Ops**: ₹0.2 Cr (5.4%)
8. **Contingency**: ₹0.15 Cr (4.1%)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd adl-budget-nextjs
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

1. **Currency Selection**: Use the dropdown to switch between INR and USD
2. **Adjust Funding**: Modify the "Raise" amount to see impact on runway
3. **Timeline Control**: Change the "Months" to adjust the planning period (6-24 months)
4. **Interactive Charts**: Hover over charts for detailed information
5. **Real-time Updates**: All metrics update automatically as you change parameters

## 🏗 Project Structure

```
adl-budget-nextjs/
├── src/
│   └── app/
│       ├── layout.tsx          # Root layout with metadata
│       ├── page.tsx            # Main dashboard component
│       └── globals.css         # Global styles
├── public/                     # Static assets
├── package.json               # Dependencies and scripts
├── tailwind.config.ts         # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
└── next.config.ts            # Next.js configuration
```

## 🎨 Customization

### Modifying Budget Data

Edit the budget categories and amounts in `src/app/page.tsx`:

```typescript
const budgetCr = {
  "Team & Salaries": 1.4,
  "Fabrication Lab": 0.5,
  "Prototype Hardware": 0.6,
  // ... other categories
};
```

### Updating Currency Conversion

Modify the conversion rate in `src/app/page.tsx`:

```typescript
const USD_TO_INR = 83; // Update with current exchange rate
```

### Styling Changes

The project uses Tailwind CSS. Modify classes in the JSX or extend the configuration in `tailwind.config.ts`.

## 📈 Key Metrics

- **Default Runway**: 12 months
- **Average Monthly Burn**: ₹0.31 Cr (~$0.37M USD)
- **Currency Conversion**: 1 USD = 83 INR (configurable)
- **Planning Horizon**: 6-24 months (adjustable)

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Deploy with zero configuration

### Other Platforms

The project can be deployed to any platform that supports Next.js:

- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Environment Variables

No environment variables are required for basic functionality.

## 📄 License

This project is proprietary to ADL Robotics.

## 🤝 Contributing

This is an internal ADL Robotics project. For contributions, please contact the development team.

## 📞 Support

For technical support or questions about the dashboard, please contact the ADL Robotics development team.

---

**Built with ❤️ by ADL Robotics**
