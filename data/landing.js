import {
  BarChart3,
  Receipt,
  PieChart,
  CreditCard,
  Globe,
  RefreshCw,
} from "lucide-react";

export const featuresData = [
  {
    icon: <CreditCard className="h-5 w-5" aria-hidden="true" />,
    title: "All accounts together",
    description:
      "Track checking and savings side by side with a combined net balance and fast account filtering.",
  },
  {
    icon: <PieChart className="h-5 w-5" aria-hidden="true" />,
    title: "Monthly budget pacing",
    description:
      "Set a spending cap and see how much you have left for the rest of the month, down to a daily safe amount.",
  },
  {
    icon: <Receipt className="h-5 w-5" aria-hidden="true" />,
    title: "Receipt scanning",
    description:
      "Snap or upload a receipt image to fill in the total, date, merchant, and category automatically.",
  },
  {
    icon: <RefreshCw className="h-5 w-5" aria-hidden="true" />,
    title: "Recurring entries",
    description:
      "Schedule rent, salaries, and subscriptions once and let background runs log them on time.",
  },
  {
    icon: <BarChart3 className="h-5 w-5" aria-hidden="true" />,
    title: "Clear spending trends",
    description:
      "Compare income and expenses over six months and break down where money goes by category.",
  },
  {
    icon: <Globe className="h-5 w-5" aria-hidden="true" />,
    title: "Multi-currency display",
    description:
      "Switch smoothly between USD, EUR, GBP, INR, JPY, CAD, and AUD without reloading your workspace.",
  },
];
