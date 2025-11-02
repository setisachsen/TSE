import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Truck, AlertCircle, Wrench, User, Plus } from 'lucide-react';
import { format, isValid, isSameDay, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// AppointmentForm Component
function AppointmentForm({ appointment, onSave, onCancel }) {
    const [formData, setFormData] = useState(
        appointment || {
            title: "",
            type: "service",
            appointment_date: new Date().toISOString().split('T')[0],
            appointment_time: "",
            customer_name: "",
            notes: ""
        }
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label>Titel *</Label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
            </div>
            <div>
                <Label>Termin-Art</Label>
                <Select value={formData.type} onValueChange={value => setFormData({...formData, type: value})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="service">Service-Termin</SelectItem>
                        <SelectItem value="customer_meeting">Kunden-Termin</SelectItem>
                        <SelectItem value="other">Sonstiges</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Datum *</Label>
                    <Input type="date" value={formData.appointment_date} onChange={e => setFormData({...formData, appointment_date: e.target.value})} required />
                </div>
                <div>
                    <Label>Uhrzeit</Label>
                    <Input type="time" value={formData.appointment_time} onChange={e => setFormData({...formData, appointment_time: e.target.value})} />
                </div>
            </div>
            <div>
                <Label>Kundenname</Label>
                <Input value={formData.customer_name} onChange={e => setFormData({...formData, customer_name: e.target.value})} />
            </div>
            <div>
                <Label>Notizen</Label>
                <Textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>Abbrechen</Button>
                <Button type="submit">Speichern</Button>
            </DialogFooter>
        </form>
    );
}

export default function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const [deliveries, appointments] = await Promise.all([
        base44.entities.Delivery.list(),
        base44.entities.Appointment.list()
      ]);

      const deliveryEvents = deliveries
        .map(d => ({ ...d, type: 'delivery', date: d.delivery_date, time: d.delivery_time, title: `Lieferung an ${d.customer_name}`, details: d.delivery_address }))
        .filter(d => d.date && isValid(parseISO(d.date)));
      
      const appointmentEvents = appointments
        .map(a => ({ ...a, date: a.appointment_date, time: a.appointment_time, details: a.notes }))
        .filter(a => a.date && isValid(parseISO(a.date)));

      setEvents([...deliveryEvents, ...appointmentEvents]);

    } catch (err) {
      console.error("Fehler beim Laden der Termine:", err);
      setError("Termine konnten nicht geladen werden.");
    } finally {
      setLoading(false);
    }
  };

  const eventsByDay = events.reduce((acc, event) => {
    const day = format(parseISO(event.date), 'yyyy-MM-dd');
    if (!acc[day]) acc[day] = [];
    acc[day].push(event);
    return acc;
  }, {});

  const selectedDayEvents = date ? eventsByDay[format(date, 'yyyy-MM-dd')] || [] : [];
  
  const handleSaveAppointment = async (appointmentData) => {
    if (editingAppointment) {
      // Update logic here if needed
    } else {
      await base44.entities.Appointment.create(appointmentData);
    }
    setShowDialog(false);
    setEditingAppointment(null);
    fetchEvents(); // Refetch all events
  };
  
  const EventIcon = ({type}) => {
      switch(type) {
          case 'delivery': return <Truck className="w-4 h-4 text-blue-500"/>;
          case 'service': return <Wrench className="w-4 h-4 text-orange-500"/>;
          case 'customer_meeting': return <User className="w-4 h-4 text-green-500"/>;
          default: return <Truck className="w-4 h-4 text-gray-500"/>;
      }
  }

  const DayWithDot = (props) => {
    const dayKey = format(props.date, 'yyyy-MM-dd');
    const hasEvents = eventsByDay[dayKey] && eventsByDay[dayKey].length > 0;
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        {props.date.getDate()}
        {hasEvents && <span className="absolute bottom-1 w-1.5 h-1.5 bg-blue-500 rounded-full"></span>}
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-slate-50 min-h-screen">
       <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-slate-900">Termin Kalender</h1>
            <p className="text-slate-600 mt-1">Übersicht aller anstehenden Termine</p>
        </div>
        <Button onClick={() => { setEditingAppointment(null); setShowDialog(true); }}>
            <Plus className="w-4 h-4 mr-2"/>
            Neuer Termin
        </Button>
      </div>

      <div className="grid lg:grid-cols-[auto_1fr] gap-6">
        <Card className="border-0 shadow-sm bg-white self-start">
            <CardContent className="p-2">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md"
                    locale={de}
                    components={{ DayContent: DayWithDot }}
                />
            </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
            <CardHeader>
                <CardTitle>
                    {date ? `Termine für ${format(date, 'eeee, dd. MMMM yyyy', { locale: de })}` : 'Kein Datum ausgewählt'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {loading && <p>Lade Termine...</p>}
                {error && <div className="text-red-600 flex items-center gap-2"><AlertCircle className="w-5 h-5" /> {error}</div>}
                
                {!loading && !error && selectedDayEvents.length > 0 ? (
                    <div className="space-y-4">
                        {selectedDayEvents
                            .sort((a, b) => (a.time || "23:59").localeCompare(b.time || "23:59"))
                            .map(event => (
                            <div key={event.id} className="p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="flex items-start gap-3">
                                    <div className="mt-1"><EventIcon type={event.type} /></div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-slate-800">{event.time ? `${event.time} Uhr` : 'Ganztägig'}</p>
                                        <p className="text-sm font-bold">{event.title}</p>
                                        <p className="text-xs text-slate-600">{event.details}</p>
                                    </div>
                                    {event.type === 'delivery' && <Badge className="bg-blue-100 text-blue-800">{event.status}</Badge>}
                                    {event.type !== 'delivery' && <Badge className="bg-gray-100 text-gray-800 capitalize">{event.type.replace('_', ' ')}</Badge>}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                   !loading && !error && (
                        <div className="text-center py-12">
                            <Truck className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                            <p className="text-slate-600 font-semibold">Keine Termine für diesen Tag geplant.</p>
                        </div>
                    )
                )}
            </CardContent>
        </Card>
      </div>
      
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>{editingAppointment ? 'Termin bearbeiten' : 'Neuer Termin'}</DialogTitle>
              </DialogHeader>
              <AppointmentForm 
                  appointment={editingAppointment}
                  onSave={handleSaveAppointment}
                  onCancel={() => setShowDialog(false)}
              />
          </DialogContent>
      </Dialog>
    </div>
  );
}