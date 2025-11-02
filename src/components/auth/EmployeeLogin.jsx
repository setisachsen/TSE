
import React, { useState } from 'react';
import { Employee } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function EmployeeLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // HINWEIS: Dies ist eine vereinfachte, unsichere clientseitige Passwortüberprüfung.
      // Für eine Produktionsanwendung muss die Authentifizierung auf einem Backend erfolgen.
      const employees = await Employee.filter({ username: username });
      
      if (employees.length === 0) {
        setError('Benutzername nicht gefunden.');
        setLoading(false);
        return;
      }

      const employee = employees[0];
      
      if (!employee.active) {
        setError('Dieser Mitarbeiter-Account ist inaktiv.');
        setLoading(false);
        return;
      }

      if (employee.password_hash === password) {
        sessionStorage.setItem('employee_logged_in', 'true');
        sessionStorage.setItem('employee_name', employee.name);
        sessionStorage.setItem('employee_role', employee.role); // Added this line
        onLoginSuccess();
      } else {
        setError('Falsches Passwort.');
      }
    } catch (err) {
      setError('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-900">
      <Card className="w-full max-w-sm shadow-2xl bg-white dark:bg-slate-800">
        <CardHeader className="text-center">
          <Shield className="mx-auto h-12 w-12 text-slate-800 dark:text-slate-200" />
          <CardTitle className="mt-2 text-slate-900 dark:text-slate-100">Mitarbeiter-Login</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">Bitte melden Sie sich an, um die App zu nutzen.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Input
                id="username"
                placeholder="Benutzername"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Input
                id="password"
                type="password"
                placeholder="Passwort"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Anmelden...' : 'Anmelden'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
