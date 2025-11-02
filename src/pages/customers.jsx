
import React, { useState, useEffect } from "react";
import { Customer } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Plus, Users, Edit, Phone, Mail, Printer } from "lucide-react"; // Added Printer
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CustomerForm from "../components/customers/CustomerForm";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    const data = await Customer.list("-created_date");
    setCustomers(data);
    setLoading(false);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.customer_number && customer.customer_number.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setShowDialog(true);
  };

  const handleSave = async (customerData) => {
    if (editingCustomer) {
      await Customer.update(editingCustomer.id, customerData);
    } else {
      await Customer.create({
        ...customerData,
        customer_number: `KD${Date.now()}`
      });
    }
    setShowDialog(false);
    setEditingCustomer(null);
    loadCustomers();
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Kunden</h1>
          <p className="text-slate-600 mt-1">Verwalten Sie Ihre Kundendatenbank</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-slate-800 hover:bg-slate-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neuer Kunde
        </Button>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Search className="w-5 h-5 text-slate-400" />
            <Input
              placeholder="Kunden suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6">
        {loading ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600">Lade Kunden...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="text-center py-12">
              <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Keine Kunden gefunden
              </h3>
              <p className="text-slate-600 mb-4">
                {searchTerm ? 'Keine Kunden entsprechen Ihrer Suche.' : 'Fügen Sie Ihren ersten Kunden hinzu.'}
              </p>
              <Button onClick={() => setShowDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Kunde hinzufügen
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers.map((customer) => (
              <Card key={customer.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">{customer.name}</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">#{customer.customer_number}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {customer.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <span>{customer.email}</span>
                      </div>
                    )}
                    {customer.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                    {customer.address && (
                      <div className="text-sm">
                        <p className="text-slate-600">Adresse:</p>
                        <p className="font-medium">{customer.address}</p>
                      </div>
                    )}
                    {customer.notes && (
                      <div className="text-sm">
                        <p className="text-slate-600">Notizen:</p>
                        <p className="text-slate-800">{customer.notes}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(customer)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Bearbeiten
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`/customer-card?id=${customer.id}`, '_blank')}
                      className="flex-1" // Added flex-1 for consistent sizing
                    >
                      <Printer className="w-4 h-4 mr-1" />
                      Karte
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? 'Kunde bearbeiten' : 'Neuer Kunde'}
            </DialogTitle>
          </DialogHeader>
          <CustomerForm
            customer={editingCustomer}
            onSave={handleSave}
            onCancel={() => {
              setShowDialog(false);
              setEditingCustomer(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
