import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Trophy,
  Calendar,
  Users,
  Shield,
  Key,
  Menu,
  ChevronRight,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useApiKey } from '@/hooks/useFootballApi';
import { footballApi } from '@/services/api';

// Views
import Dashboard from '@/views/Dashboard';
import Teams from '@/views/Teams';
import Leagues from '@/views/Leagues';
import Standings from '@/views/Standings';
import Fixtures from '@/views/Fixtures';
import Players from '@/views/Players';
import Statistics from '@/views/Statistics';

type ViewType =
  | 'dashboard'
  | 'teams'
  | 'leagues'
  | 'standings'
  | 'fixtures'
  | 'players'
  | 'statistics';

interface NavItem {
  id: ViewType;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: 'dashboard',   label: 'Dashboard',       icon: LayoutDashboard },
  { id: 'teams',       label: 'Equipos',          icon: Shield          },
  { id: 'leagues',     label: 'Ligas',            icon: Trophy          },
  { id: 'standings',   label: 'Clasificación',    icon: BarChart3       },
  { id: 'fixtures',    label: 'Partidos',         icon: Calendar        },
  { id: 'players',     label: 'Jugadores',        icon: Users           },
  { id: 'statistics',  label: 'Estadísticas',     icon: TrendingUp      },
];

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const { apiKey, hasKey, setApiKey, clearApiKey } = useApiKey();
  const [apiStatus, setApiStatus] = useState<{ valid: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!hasKey) setApiKeyDialogOpen(true);
  }, [hasKey]);

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) return;
    setApiKey(apiKeyInput.trim());
    try {
      await footballApi.getStatus();
      setApiStatus({ valid: true, message: 'API key válida ✓' });
      setTimeout(() => {
        setApiKeyDialogOpen(false);
        setApiStatus(null);
      }, 1500);
    } catch {
      setApiStatus({ valid: false, message: 'Error al validar la API key' });
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':  return <Dashboard />;
      case 'teams':      return <Teams />;
      case 'leagues':    return <Leagues />;
      case 'standings':  return <Standings />;
      case 'fixtures':   return <Fixtures />;
      case 'players':    return <Players />;
      case 'statistics': return <Statistics />;
      default:           return <Dashboard />;
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6">
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Trophy className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-lg font-bold text-white">Football Stats</p>
          <p className="text-xs text-slate-400">Pro</p>
        </div>
      </div>

      <Separator className="bg-slate-800" />

      {/* Nav */}
      <ScrollArea className="flex-1 py-4">
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-400' : ''}`} />
                {item.label}
                {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
              </button>
            );
          })}
        </nav>
      </ScrollArea>

      {/* API Status */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-2 h-2 rounded-full ${hasKey ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span className="text-xs text-slate-400">
            {hasKey ? 'API Conectada' : 'Sin API Key'}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
          onClick={() => { setApiKeyInput(apiKey); setApiKeyDialogOpen(true); }}
        >
          <Key className="w-4 h-4 mr-2" />
          Configurar API
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Mobile Sheet Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-72 bg-slate-900 border-slate-800 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Desktop Layout */}
      <div className="flex h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 bg-slate-900 border-r border-slate-800">
          <SidebarContent />
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-slate-400"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <h2 className="text-lg font-semibold text-white">
                {navItems.find((i) => i.id === currentView)?.label}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {!hasKey && (
                <Badge variant="destructive" className="hidden sm:flex">
                  API Key Requerida
                </Badge>
              )}
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-auto">
            {renderView()}
          </div>
        </main>
      </div>

      {/* API Key Dialog */}
      <Dialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="w-5 h-5 text-emerald-400" />
              Configurar API Key
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Ingresa tu API key de{' '}
              <a
                href="https://dashboard.api-football.com/register"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                API-Football
              </a>{' '}
              para acceder a los datos en tiempo real.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <Input
                id="api-key"
                type="password"
                placeholder="Tu API key..."
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveApiKey()}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            {apiStatus && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  apiStatus.valid
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}
              >
                {apiStatus.message}
              </div>
            )}

            <div className="flex gap-3">
              {hasKey && (
                <Button
                  variant="outline"
                  className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800"
                  onClick={() => { clearApiKey(); setApiKeyInput(''); }}
                >
                  Eliminar
                </Button>
              )}
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={handleSaveApiKey}
                disabled={!apiKeyInput.trim()}
              >
                Guardar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
