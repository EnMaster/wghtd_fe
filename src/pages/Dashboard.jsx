import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingDown, TrendingUp, Scale, Calendar } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/lib/api';

export default function Dashboard() {
  const [misurazioni, setMisurazioni] = useState([]);
  const [stats, setStats] = useState({
    pesoAttuale: null,
    variazione: null,
    totaleMisurazioni: 0,
    mediaStomaco: 0,
  });
  const [periodo, setPeriodo] = useState('month');
  const [rangeCustom, setRangeCustom] = useState({ start: '', end: '' });
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [periodo]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/misurazioni');
      const data = response.data;
      
      if (data.length === 0) {
        setMisurazioni([]);
        setStats({
          pesoAttuale: '-',
          variazione: '0.0',
          totaleMisurazioni: 0,
          mediaStomaco: 0,
        });
        setLoading(false);
        return;
      }

      // Ordina per data/ora più recente prima
      const sorted = [...data].sort((a, b) => {
        const dateA = new Date(`${a.data} ${a.ora}`);
        const dateB = new Date(`${b.data} ${b.ora}`);
        return dateB - dateA;
      });

      // Filtra in base al periodo selezionato
      let filtrate = sorted;
      const oggi = new Date();
      
      if (periodo === 'week') {
        const inizioSettimana = new Date(oggi);
        inizioSettimana.setDate(oggi.getDate() - oggi.getDay());
        inizioSettimana.setHours(0, 0, 0, 0);
        filtrate = sorted.filter(m => new Date(m.data) >= inizioSettimana);
      } else if (periodo === 'month') {
        const inizioMese = new Date(oggi.getFullYear(), oggi.getMonth(), 1);
        filtrate = sorted.filter(m => new Date(m.data) >= inizioMese);
      } else if (periodo === 'year') {
        const inizioAnno = new Date(oggi.getFullYear(), 0, 1);
        filtrate = sorted.filter(m => new Date(m.data) >= inizioAnno);
      } else if (periodo === 'custom' && rangeCustom.start && rangeCustom.end) {
        filtrate = sorted.filter(m => {
          const dataMis = new Date(m.data);
          return dataMis >= new Date(rangeCustom.start) && dataMis <= new Date(rangeCustom.end);
        });
      }
      // Se 'all' non filtra nulla

      setMisurazioni(filtrate);

      // Calcola statistiche
      if (sorted.length > 0) {
        const pesoAttuale = parseFloat(sorted[0].peso);
        const pesoInizio = parseFloat(sorted[sorted.length - 1].peso);
        const variazione = pesoAttuale - pesoInizio;
        
        const conStomacoVuoto = sorted.filter(m => m.stomaco_vuoto).length;
        const percentualeStomaco = Math.round((conStomacoVuoto / sorted.length) * 100);

        setStats({
          pesoAttuale: pesoAttuale.toFixed(1),
          variazione: variazione.toFixed(1),
          totaleMisurazioni: sorted.length,
          mediaStomaco: percentualeStomaco,
        });
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Prepara dati per il grafico (ordine cronologico)
  const chartData = misurazioni
    .slice()
    .reverse()
    .map(m => ({
      data: new Date(m.data).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' }),
      peso: parseFloat(m.peso),
      stomacoVuoto: m.stomaco_vuoto,
    }));

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground">Caricamento...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header con filtro */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground">Panoramica delle tue misurazioni</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <Select value={periodo} onValueChange={(val) => {
              setPeriodo(val);
              setShowCustomRange(val === 'custom');
            }}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Questa settimana</SelectItem>
                <SelectItem value="month">Questo mese</SelectItem>
                <SelectItem value="year">Questo anno</SelectItem>
                <SelectItem value="all">Tutto</SelectItem>
                <SelectItem value="custom">Range personalizzato</SelectItem>
              </SelectContent>
            </Select>

            {showCustomRange && (
              <>
                <Input
                  type="date"
                  placeholder="Da"
                  value={rangeCustom.start}
                  onChange={(e) => setRangeCustom({ ...rangeCustom, start: e.target.value })}
                  className="w-[150px]"
                />
                <Input
                  type="date"
                  placeholder="A"
                  value={rangeCustom.end}
                  onChange={(e) => setRangeCustom({ ...rangeCustom, end: e.target.value })}
                  className="w-[150px]"
                />
                <Button onClick={fetchData}>Applica</Button>
              </>
            )}
          </div>
        </div>

        {/* Cards Statistiche */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Peso Attuale</CardTitle>
              <Scale className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stats.pesoAttuale === '-' ? 'text-muted-foreground' : ''}`}>
                {stats.pesoAttuale === '-' ? '-' : `${stats.pesoAttuale} kg`}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.pesoAttuale === '-' ? 'Nessuna misurazione' : 'Ultima misurazione'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Variazione</CardTitle>
              {stats.variazione === '0.0' || stats.variazione === '-' ? (
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              ) : parseFloat(stats.variazione) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-red-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-green-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${
                stats.variazione === '-' ? 'text-muted-foreground' : 
                parseFloat(stats.variazione) >= 0 ? 'text-red-500' : 'text-green-500'
              }`}>
                {stats.variazione === '-' ? '-' : `${stats.variazione > 0 ? '+' : ''}${stats.variazione} kg`}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.variazione === '-' ? 'Nessun dato' : 'Dall\'inizio'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Misurazioni</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totaleMisurazioni}</div>
              <p className="text-xs text-muted-foreground mt-1">Totali registrate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">A Stomaco Vuoto</CardTitle>
              <Scale className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.mediaStomaco}%</div>
              <p className="text-xs text-muted-foreground mt-1">Delle misurazioni</p>
            </CardContent>
          </Card>
        </div>

        {/* Grafico o messaggio vuoto */}
        {misurazioni.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                Nessuna misurazione trovata per il periodo selezionato. Inizia ad aggiungerne una dalla sezione Misurazioni!
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Andamento Peso</CardTitle>
              <CardDescription>Evoluzione del peso nel periodo selezionato</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="data" />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="peso" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}