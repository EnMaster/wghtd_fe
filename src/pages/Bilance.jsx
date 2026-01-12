import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

export default function Bilance() {
  const [strumenti, setStrumenti] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    marca: '',
    descrizione: '',
  });

  useEffect(() => {
    fetchStrumenti();
  }, []);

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
      await api.post('/strumenti', formData);
      setFormData({ nome: '', marca: '', descrizione: '' });
      fetchStrumenti();
    } catch (err) {
      console.error('Error creating strumento:', err);
      alert('Errore durante la creazione della bilancia');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Sei sicuro di voler eliminare questa bilancia?')) return;

    try {
      await api.delete(`/strumenti/${id}`);
      fetchStrumenti();
    } catch (err) {
      console.error('Error deleting strumento:', err);
      alert(err.response?.data?.message || 'Errore durante l\'eliminazione');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Bilance</h2>
          <p className="text-muted-foreground">
            Gestisci i tuoi strumenti di misurazione
          </p>
        </div>

        {/* Form Inserimento */}
        <Card>
          <CardHeader>
            <CardTitle>Nuova Bilancia</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  placeholder="Bilancia Digitale"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="marca">Marca</Label>
                <Input
                  id="marca"
                  placeholder="Xiaomi"
                  value={formData.marca}
                  onChange={(e) =>
                    setFormData({ ...formData, marca: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="descrizione">Descrizione</Label>
                <Input
                  id="descrizione"
                  placeholder="Bilancia smart bluetooth"
                  value={formData.descrizione}
                  onChange={(e) =>
                    setFormData({ ...formData, descrizione: e.target.value })
                  }
                />
              </div>

              <div className="flex items-end">
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Salvataggio...' : 'Aggiungi'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Tabella */}
        <Card>
          <CardHeader>
            <CardTitle>Elenco Bilance</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Marca</TableHead>
                  <TableHead>Descrizione</TableHead>
                  <TableHead>Creata da</TableHead>
                  <TableHead className="text-right">Azioni</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {strumenti.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      Nessuna bilancia trovata
                    </TableCell>
                  </TableRow>
                ) : (
                  strumenti.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.nome}</TableCell>
                      <TableCell>{s.marca || '-'}</TableCell>
                      <TableCell>{s.descrizione || '-'}</TableCell>
                      <TableCell>{s.creatore?.name || '-'}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(s.id)}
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