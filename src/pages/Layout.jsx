

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "./utils";
import { Button } from "@/components/ui/button";
import {
  Home,
  ShoppingCart,
  ShoppingBag,
  Package,
  Users,
  TrendingDown,
  ScanLine,
  Tags,
  BarChart3,
  Truck,
  RotateCcw,
  Settings,
  Menu,
  LogOut,
  Sun,
  Moon,
  User,
  HelpCircle,
  FileText,
  X,
  CalendarDays,
  Shield // For new Fiscal Export page
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import EmployeeLogin from "./components/auth/EmployeeLogin";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null); // base44 user
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [company, setCompany] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [isEmployeeLoggedIn, setIsEmployeeLoggedIn] = useState(false);
  const [employeeName, setEmployeeName] = useState("");
  const [employeeRole, setEmployeeRole] = useState(null);

  useEffect(() => {
    const loggedIn = sessionStorage.getItem('employee_logged_in') === 'true';
    if (loggedIn) {
        setIsEmployeeLoggedIn(true);
        setEmployeeName(sessionStorage.getItem('employee_name') || 'Mitarbeiter');
        setEmployeeRole(sessionStorage.getItem('employee_role') || 'employee');
    }

    (async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        const companies = await base44.entities.Company.list();
        if (companies.length > 0) {
          setCompany(companies[0]);
        }
      } catch (error) {
        // Not a logged-in base44 user, which is fine for employee login
      }
    })();
  }, [isEmployeeLoggedIn]);

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };
  
  const handleLogout = () => {
    sessionStorage.removeItem('employee_logged_in');
    sessionStorage.removeItem('employee_name');
    sessionStorage.removeItem('employee_role');
    setIsEmployeeLoggedIn(false);
    // Optional: auch base44 user ausloggen, falls verwendet
    // base44.auth.logout(); 
  };
  
  if (currentPageName === "customer-tracking" || currentPageName === "delivery-tracking") {
      return <>{children}</>;
  }

  if (!isEmployeeLoggedIn) {
      return <EmployeeLogin onLoginSuccess={() => setIsEmployeeLoggedIn(true)} />;
  }
  
  const allNavigationItems = [
    { title: "Dashboard", url: createPageUrl("dashboard"), icon: Home },
    { title: "Kasse / Verkaufen", url: createPageUrl("sell"), icon: ShoppingCart },
    { title: "Ankauf", url: createPageUrl("purchase"), icon: ShoppingBag },
    { title: "Artikel", url: createPageUrl("products"), icon: Package },
    { title: "Ersatzteile", url: createPageUrl("spare-parts"), icon: Package },
    { title: "Kunden", url: createPageUrl("customers"), icon: Users },
    { title: "Ausgaben", url: createPageUrl("expenses"), icon: TrendingDown },
    { title: "Rechnungen", url: createPageUrl("invoices"), icon: FileText },
    { title: "Lieferungen", url: createPageUrl("deliveries"), icon: Truck },
    { title: "Kalender", url: createPageUrl("calendar"), icon: CalendarDays },
    { title: "Rücknahmen", url: createPageUrl("returns"), icon: RotateCcw },
    { title: "QR Scanner", url: createPageUrl("scanner"), icon: ScanLine },
    { title: "Etiketten", url: createPageUrl("labels"), icon: Tags },
    { title: "Verkaufsaufsteller", url: createPageUrl("sale-signs"), icon: Tags },
    { title: "Berichte", url: createPageUrl("reports"), icon: BarChart3 },
    { title: "Finanzamt-Export", url: createPageUrl("fiscal-export"), icon: Shield },
    { title: "Hilfe", url: createPageUrl("help"), icon: HelpCircle },
    { title: "Einstellungen", url: createPageUrl("settings"), icon: Settings },
  ];

  const navigationItems = employeeRole === 'fahrer'
    ? allNavigationItems.filter(item => item.title === "Lieferungen")
    : allNavigationItems;

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.url;
    return (
      <Link
        to={item.url}
        onClick={() => isSidebarOpen && setIsSidebarOpen(false)}
        className={`flex items-center p-2 rounded-lg transition-colors ${
          isActive
            ? "bg-slate-700 text-white"
            : "text-slate-300 hover:bg-slate-600 hover:text-white"
        }`}
      >
        <item.icon className="w-5 h-5 mr-3" />
        <span className="text-sm font-medium">{item.title}</span>
      </Link>
    );
  };

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <div
        className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>
      <aside
        className={`fixed top-0 left-0 z-30 h-full w-64 bg-slate-800 text-white flex flex-col transition-transform transform lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-700">
          <h1 className="text-xl font-bold">{company?.app_name || 'HandelsApp'}</h1>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-slate-700 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </Button>
        </div>
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => (
            <NavItem key={item.title} item={item} />
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700 space-y-2">
           <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-slate-300 hover:text-white">
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </Button>
            <div className="flex-1 text-sm text-slate-400 truncate">
                <p className="font-semibold text-slate-200 truncate">{employeeName}</p>
                <p className="text-xs truncate">{user?.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-300 hover:text-white">
              <LogOut className="w-5 h-5" />
            </Button>
           </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col lg:pl-64">
        <header className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-b dark:border-slate-700 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(true)}
            className="text-slate-800 dark:text-white"
          >
            <Menu className="w-6 h-6" />
          </Button>
          <h1 className="text-lg font-bold text-slate-800 dark:text-white">{company?.app_name || 'HandelsApp'}</h1>
        </header>
        <div className="flex-1 overflow-y-auto">
            {children}
        </div>
      </main>
    </div>
  );
}

