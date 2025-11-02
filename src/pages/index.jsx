import Layout from "./Layout.jsx";

import sell from "./sell";

import dashboard from "./dashboard";

import products from "./products";

import settings from "./settings";

import customers from "./customers";

import purchase from "./purchase";

import reports from "./reports";

import Dashboard from "./Dashboard";

import labels from "./labels";

import scanner from "./scanner";

import purchase-receipt from "./purchase-receipt";

import sale-receipt from "./sale-receipt";

import customer-card from "./customer-card";

import deliveries from "./deliveries";

import returns from "./returns";

import expenses from "./expenses";

import delivery-tracking from "./delivery-tracking";

import help from "./help";

import customer-tracking from "./customer-tracking";

import invoices from "./invoices";

import calendar from "./calendar";

import fiscal-export from "./fiscal-export";

import spare-parts from "./spare-parts";

import sale-signs from "./sale-signs";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    sell: sell,
    
    dashboard: dashboard,
    
    products: products,
    
    settings: settings,
    
    customers: customers,
    
    purchase: purchase,
    
    reports: reports,
    
    Dashboard: Dashboard,
    
    labels: labels,
    
    scanner: scanner,
    
    purchase-receipt: purchase-receipt,
    
    sale-receipt: sale-receipt,
    
    customer-card: customer-card,
    
    deliveries: deliveries,
    
    returns: returns,
    
    expenses: expenses,
    
    delivery-tracking: delivery-tracking,
    
    help: help,
    
    customer-tracking: customer-tracking,
    
    invoices: invoices,
    
    calendar: calendar,
    
    fiscal-export: fiscal-export,
    
    spare-parts: spare-parts,
    
    sale-signs: sale-signs,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<sell />} />
                
                
                <Route path="/sell" element={<sell />} />
                
                <Route path="/dashboard" element={<dashboard />} />
                
                <Route path="/products" element={<products />} />
                
                <Route path="/settings" element={<settings />} />
                
                <Route path="/customers" element={<customers />} />
                
                <Route path="/purchase" element={<purchase />} />
                
                <Route path="/reports" element={<reports />} />
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/labels" element={<labels />} />
                
                <Route path="/scanner" element={<scanner />} />
                
                <Route path="/purchase-receipt" element={<purchase-receipt />} />
                
                <Route path="/sale-receipt" element={<sale-receipt />} />
                
                <Route path="/customer-card" element={<customer-card />} />
                
                <Route path="/deliveries" element={<deliveries />} />
                
                <Route path="/returns" element={<returns />} />
                
                <Route path="/expenses" element={<expenses />} />
                
                <Route path="/delivery-tracking" element={<delivery-tracking />} />
                
                <Route path="/help" element={<help />} />
                
                <Route path="/customer-tracking" element={<customer-tracking />} />
                
                <Route path="/invoices" element={<invoices />} />
                
                <Route path="/calendar" element={<calendar />} />
                
                <Route path="/fiscal-export" element={<fiscal-export />} />
                
                <Route path="/spare-parts" element={<spare-parts />} />
                
                <Route path="/sale-signs" element={<sale-signs />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}