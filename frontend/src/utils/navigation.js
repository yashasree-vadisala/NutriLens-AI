import {
  LayoutDashboard, ScanLine, BookOpen, MessageCircle, Sparkles,
  ChefHat, CalendarDays, BarChart3, User,
} from 'lucide-react'

// Single source of truth for sidebar, bottom nav and routes.
// `milestone` tells the placeholder page when the real feature arrives.
export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', path: '/app', end: true, icon: LayoutDashboard, milestone: 8,
    description: 'Your daily nutrition summary and trends.' },
  { key: 'scan', label: 'Scan Food', path: '/app/scan', icon: ScanLine, milestone: 5,
    description: 'Upload or capture a meal photo and review detected foods.' },
  { key: 'diary', label: 'Meal Diary', path: '/app/diary', icon: BookOpen, milestone: 8,
    description: 'Breakfast, lunch, dinner and snacks you have saved.' },
  { key: 'coach', label: 'AI Coach', path: '/app/coach', icon: MessageCircle, milestone: 9,
    description: 'Ask nutrition questions grounded in verified food data.' },
  { key: 'recommendations', label: 'Suggestions', path: '/app/recommendations', icon: Sparkles, milestone: 9,
    description: 'Practical food alternatives and additions based on your goals.' },
  { key: 'pantry', label: 'Pantry & Recipes', path: '/app/pantry', icon: ChefHat, milestone: 10,
    description: 'Recipe ideas from the ingredients you have.' },
  { key: 'planner', label: 'Meal Planner', path: '/app/planner', icon: CalendarDays, milestone: 10,
    description: 'Daily and weekly meal plans.' },
  { key: 'reports', label: 'Reports', path: '/app/reports', icon: BarChart3, milestone: 8,
    description: 'Weekly and monthly insights from your logged meals.' },
  { key: 'profile', label: 'Profile', path: '/app/profile', icon: User, milestone: 3,
    description: 'Your details, goals and dietary restrictions.' },
]

// Mobile bottom bar: order matters (Scan sits in the centre). Everything else goes in "More".
export const MOBILE_PRIMARY_KEYS = ['dashboard', 'diary', 'scan', 'coach']
