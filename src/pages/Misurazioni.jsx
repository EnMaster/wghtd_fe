import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Trash2 } from 'lucide-react';
import api from '@/lib/api';

export default function Misurazioni() {
  const [misurazioni, setMisurazioni] = useState([]);
  const [strumenti, setStrumenti] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    peso: '',
    data: new Date().toISOString().split('T')[0],
    ora: new Date().toTimeString().slice(0, 5),
    strumento_id: '',
    stomaco_vuoto: false,
  });

  useEffect(() => {
    fetchMisurazioni();
    fetchStrumenti();
  }, []);

  const fetchMisurazioni = async () => {
    try {
      const response = await api.get('/misurazioni');
      setMisurazioni(response.data);
    } catch (err) {
      console.error('Error fetching misurazioni:', err);
    }
  };

  const fetchStrumenti = async () => {
    try {
      const response = await api.get('/strumenti');
      setStrumenti(response.data);
    } catch (err) {
      console.error('Error fetching strumenti:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Aggiungi :00 ai secondi
      const oraCompleta = `${formData.ora}:00`;
      
      await api.post('/misurazioni', {
        ...formData,
        ora: oraCompleta
      });
      
      setFormData({
        peso: '',
        data: new Date().toISOString().split('T')[0],
        ora: new Date().toTimeString().slice(0, 5),
        strumento_id: '',
        stomaco_vuoto: false,
      });
      fetchMisurazioni();
    } catch (err) {
      console.error('Error creating misurazione:', err);
      alert('Errore durante la creazione della misurazione');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Sei sicuro di voler eliminare questa misurazione?')) return;

    try {
      await api.delete(`/misurazioni/${id}`);
      fetchMisurazioni();
    } catch (err) {
      console.error('Error deleting misurazione:', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Misurazioni</h2>
          <p className="text-muted-foreground">
            Gestisci le tue misurazioni del peso
          </p>
        </div>

        {/* Form Inserimento */}
        <Card>
          <CardHeader>
            <CardTitle>Nuova Misurazione</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-5">
              <div className="space-y-2">
                <Label htmlFor="peso">Peso (kg)</Label>
                <Input
                  id="peso"
                  type="number"
                  step="0.01"
                  placeholder="75.5"
                  value={formData.peso}
                  onChange={(e) =>
                    setFormData({ ...formData, peso: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="data">Data</Label>
                <Input
                  id="data"
                  type="date"
                  value={formData.data}
                  onChange={(e) =>
                    setFormData({ ...formData, data: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ora">Ora</Label>
                <Input
                  id="ora"
                  type="time"
                  value={formData.ora}
                  onChange={(e) =>
                    setFormData({ ...formData, ora: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="strumento">Bilancia</Label>
                <Select
                  value={formData.strumento_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, strumento_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleziona..." />
                  </SelectTrigger>
                  <SelectContent>
                    {strumenti.map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="stomaco_vuoto"
                    checked={formData.stomaco_vuoto}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, stomaco_vuoto: checked })
                    }
                  />
                  <Label htmlFor="stomaco_vuoto" className="text-sm">
                    A stomaco vuoto
                  </Label>
                </div>
                <Button type="submit" disabled={loading} className="ml-auto">
                  {loading ? 'Salvataggio...' : 'Aggiungi'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Tabella */}
        <Card>
          <CardHeader>
            <CardTitle>Storico Misurazioni</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Ora</TableHead>
                  <TableHead>Peso</TableHead>
                  <TableHead>Bilancia</TableHead>
                  <TableHead>Stomaco Vuoto</TableHead>
                  <TableHead className="text-right">Azioni</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {misurazioni.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      Nessuna misurazione trovata
                    </TableCell>
                  </TableRow>
                ) : (
                  misurazioni.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell>{new Date(m.data).toLocaleDateString('it-IT')}</TableCell>
                      <TableCell>{m.ora.slice(0, 5)}</TableCell>
                      <TableCell className="font-medium">{m.peso} kg</TableCell>
                      <TableCell>{m.strumento?.nome || '-'}</TableCell>
                      <TableCell>{m.stomaco_vuoto ? '✓' : '-'}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(m.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}