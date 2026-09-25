import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { LogIn, Loader2, Eye, EyeOff, Users } from 'lucide-react';
import lamtexLogo from '@/src/assets/Lamtex Logo.png';
import { setSelectedBranch } from '@/src/lib/selectedBranchStorage';
import {
  LAMTEX_BRANCH_CALABARZON,
  LAMTEX_BRANCH_NCR,
  LAMTEX_BRANCH_QUEZON,
  LAMTEX_BRANCH_VISAYAS,
} from '@/src/constants/lamtexBranches';

interface AccountEntry {
  branch: string;
  id: string;
  name: string;
  email: string;
  role: string;
  password: string;
}

const ACCOUNTS: AccountEntry[] = [
  // Executive
  { branch: 'Executive', id: 'EXEC-001', name: 'Executive', email: 'executive@lamtex.com', role: 'Executive', password: 'Lamtex@2026' },
  // Manila (NCR)
  { branch: LAMTEX_BRANCH_NCR, id: 'AGT-MNL-001', name: 'Ana Reyes', email: 'ana.reyes.manila@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'AGT-MNL-002', name: 'Carlos Buenaventura', email: 'carlos.buenaventura.manila@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'AGT-MNL-003', name: 'Rica Lim', email: 'rica.lim.manila@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'LOG-MNL-001', name: 'Miguel Santos', email: 'miguel.santos.manila@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'LOG-MNL-002', name: 'Jasmine Cruz', email: 'jasmine.cruz.manila@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'WH-MNL-001', name: 'Jose Ramos', email: 'jose.ramos.manila@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'WH-MNL-002', name: 'Patricia Navarro', email: 'patricia.navarro.manila@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'DRV-MNL-001', name: 'Danilo Ramos', email: 'danilo.ramos.drv.manila@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'DRV-MNL-002', name: 'Ernesto Cruz', email: 'ernesto.cruz.drv.manila@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_NCR, id: 'DRV-MNL-003', name: 'Ferdinand Reyes', email: 'ferdinand.reyes.drv.manila@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  // Cebu (Visayas)
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'AGT-CEB-001', name: 'Marco Villanueva', email: 'marco.villanueva.cebu@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'AGT-CEB-002', name: 'Sofia Tan', email: 'sofia.tan.cebu@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'AGT-CEB-003', name: 'Diego Flores', email: 'diego.flores.cebu@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'LOG-CEB-001', name: 'Ramon Dela Cruz', email: 'ramon.delacruz.cebu@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'LOG-CEB-002', name: 'Elena Reyes', email: 'elena.reyes.cebu@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'WH-CEB-001', name: 'Antonio Garces', email: 'antonio.garces.cebu@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'WH-CEB-002', name: 'Maria Ledesma', email: 'maria.ledesma.cebu@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'DRV-CEB-001', name: 'Gregorio Salazar', email: 'gregorio.salazar.drv.cebu@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'DRV-CEB-002', name: 'Hernando Tolentino', email: 'hernando.tolentino.drv.cebu@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_VISAYAS, id: 'DRV-CEB-003', name: 'Isidro Ramos', email: 'isidro.ramos.drv.cebu@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  // Batangas (Calabarzon)
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'AGT-BTG-001', name: 'Leo Marasigan', email: 'leo.marasigan.batangas@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'AGT-BTG-002', name: 'Nina Ilagan', email: 'nina.ilagan.batangas@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'AGT-BTG-003', name: 'Roy Castillo', email: 'roy.castillo.batangas@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'LOG-BTG-001', name: 'Bernard Ocampo', email: 'bernard.ocampo.batangas@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'LOG-BTG-002', name: 'Cynthia Bautista', email: 'cynthia.bautista.batangas@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'WH-BTG-001', name: 'Roberto Mendoza', email: 'roberto.mendoza.batangas@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'WH-BTG-002', name: 'Luz Aguilar', email: 'luz.aguilar.batangas@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'DRV-BTG-001', name: 'Jaime Navarro', email: 'jaime.navarro.drv.batangas@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'DRV-BTG-002', name: 'Karlo Paredes', email: 'karlo.paredes.drv.batangas@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_CALABARZON, id: 'DRV-BTG-003', name: 'Lorenzo Dizon', email: 'lorenzo.dizon.drv.batangas@lamtex.com', role: 'Driver', password: 'Lamtex@2026' },
  // Quezon
  { branch: LAMTEX_BRANCH_QUEZON, id: 'AGT-QZN-001', name: 'Ina Morales', email: 'ina.morales.quezon@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_QUEZON, id: 'AGT-QZN-002', name: 'Gabriel Ramos', email: 'gabriel.ramos.quezon@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_QUEZON, id: 'AGT-QZN-003', name: 'Michelle Dy', email: 'michelle.dy.quezon@lamtex.com', role: 'Agent', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_QUEZON, id: 'LOG-QZN-001', name: 'Armand Vergara', email: 'armand.vergara.quezon@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_QUEZON, id: 'LOG-QZN-002', name: 'Denise Lopez', email: 'denise.lopez.quezon@lamtex.com', role: 'Logistics', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_QUEZON, id: 'WH-QZN-001', name: 'Warren Castro', email: 'warren.castro.quezon@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
  { branch: LAMTEX_BRANCH_QUEZON, id: 'WH-QZN-002', name: 'Hannah Torres', email: 'hannah.torres.quezon@lamtex.com', role: 'Warehouse', password: 'Lamtex@2026' },
];

const BRANCH_COLORS: Record<string, string> = {
  Executive: 'bg-purple-100 text-purple-700 border-purple-200',
  [LAMTEX_BRANCH_NCR]:        'bg-blue-100 text-blue-700 border-blue-200',
  [LAMTEX_BRANCH_VISAYAS]:   'bg-teal-100 text-teal-700 border-teal-200',
  [LAMTEX_BRANCH_CALABARZON]: 'bg-orange-100 text-orange-700 border-orange-200',
  [LAMTEX_BRANCH_QUEZON]:     'bg-violet-100 text-violet-800 border-violet-200',
};

const ROLE_COLORS: Record<string, string> = {
  Executive: 'text-purple-600',
  Agent:     'text-gray-500',
  Logistics: 'text-green-600',
  Warehouse: 'text-rose-600',
  Driver:    'text-sky-600',
};

const BRANCH_OPTIONS = [
  LAMTEX_BRANCH_NCR,
  LAMTEX_BRANCH_VISAYAS,
  LAMTEX_BRANCH_CALABARZON,
  LAMTEX_BRANCH_QUEZON,
] as const;

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('executive@lamtex.com');
  const [password, setPassword] = useState('Lamtex@2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [activeAccount, setActiveAccount] = useState<string>('executive@lamtex.com');
  const [selectedBranch, setSelectedBranch] = useState<string>(LAMTEX_BRANCH_NCR);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) { setError(authError.message); setLoading(false); return; }
    // Access gate: block revoked / deleted employees from entering.
    try {
      const { data: blocked, error: blockErr } = await supabase.rpc('my_access_revoked');
      if (!blockErr && blocked === true) {
        await supabase.auth.signOut();
        setError('Your access has been revoked. Please contact an administrator.');
        setLoading(false);
        return;
      }
    } catch {
      /* ignore — keep login working if the access RPC is missing */
    }
    const account = ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    if (account && account.branch !== 'Executive') {
      setSelectedBranch(account.branch);
    }
    navigate('/', { replace: true });
  };

  const autofill = (account: AccountEntry) => {
    setEmail(account.email);
    setPassword(account.password);
    setActiveAccount(account.email);
    setError(null);
  };

  const accountButtonClass = (accountEmail: string) =>
    `w-full min-w-0 text-left px-3 py-2.5 sm:px-4 transition-colors hover:bg-gray-50 ${
      activeAccount === accountEmail ? 'bg-red-50 border-l-2 border-red-500' : 'border-l-2 border-transparent'
    }`;

  const renderAccountButton = (account: AccountEntry) => (
    <button
      key={account.id}
      type="button"
      onClick={() => autofill(account)}
      className={accountButtonClass(account.email)}
    >
      <div className="flex items-start justify-between gap-2 min-w-0">
        <span className="text-sm font-medium text-gray-800 min-w-0 break-words">{account.name}</span>
        <span className={`text-[10px] font-semibold shrink-0 pt-0.5 ${ROLE_COLORS[account.role] ?? 'text-gray-500'}`}>
          {account.role}
        </span>
      </div>
      <div className="text-[11px] text-gray-400 mt-0.5 break-all">{account.email}</div>
    </button>
  );

  return (
    <div className="flex min-h-screen w-full items-start justify-center overflow-x-hidden bg-gray-100 lg:items-center">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4 sm:py-6 lg:flex-row lg:items-start lg:gap-6 lg:px-6">

        {/* Sign-in first on small screens; right column from lg up */}
        <div className="order-1 mx-auto flex w-full max-w-md min-w-0 flex-col lg:order-2 lg:mx-0 lg:max-w-none lg:flex-1">
          <div className="mb-4 flex justify-center sm:mb-6">
            <img
              src={lamtexLogo}
              alt="Lamtex"
              className="max-h-10 w-auto max-w-full object-contain sm:max-h-12 lg:max-h-14"
            />
          </div>
          <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-lg sm:p-6 lg:p-8">
            <div className="mb-5 text-center sm:mb-6">
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Sign In</h1>
              <p className="mt-1 text-sm leading-snug text-pretty text-gray-500">
                Enter your credentials to access the dashboard
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="min-w-0">
                <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-base transition-colors focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 sm:text-sm"
                  placeholder="you@lamtex.com"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">Password</label>
                <div className="relative min-w-0">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 pr-12 text-base transition-colors focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 sm:text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="break-words rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:bg-red-400"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>

        {/* Demo accounts: collapsible below the form on small screens, sidebar on desktop */}
        <div className="order-2 mx-auto flex min-h-0 w-full max-w-md min-w-0 flex-col overflow-visible rounded-xl border border-gray-200 bg-white shadow-lg lg:order-1 lg:mx-0 lg:max-w-none lg:w-72 lg:max-h-[calc(100vh-3rem)] lg:shrink-0 lg:overflow-hidden xl:w-80">
          <div className="space-y-2 border-b border-gray-100 bg-gray-50 px-3 py-3 sm:px-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Users className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Quick Account Select</p>
              </div>
              <button
                type="button"
                className="inline-flex min-h-9 shrink-0 items-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 lg:hidden"
                aria-expanded={pickerOpen}
                onClick={() => setPickerOpen((open) => !open)}
              >
                {pickerOpen ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className={`text-xs text-gray-400 ${pickerOpen ? 'block' : 'hidden'} lg:block`}>
              Click any row to autofill credentials
            </p>
            <select
              value={selectedBranch}
              onChange={e => setSelectedBranch(e.target.value)}
              className={`${pickerOpen ? 'block' : 'hidden'} lg:block w-full min-h-10 min-w-0 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-700 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400`}
            >
              {BRANCH_OPTIONS.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div
            className={`${pickerOpen ? 'flex' : 'hidden'} lg:flex min-h-0 flex-1 flex-col`}
          >
            <div className="min-h-0 flex-1 divide-y divide-gray-100 overflow-y-visible lg:overflow-y-auto lg:overscroll-y-contain">
              <div>
                <div className="sticky top-0 z-10 flex items-center gap-2 bg-white px-3 py-1.5 sm:px-4">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${BRANCH_COLORS['Executive'] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                    Executive
                  </span>
                </div>
                {ACCOUNTS.filter(a => a.branch === 'Executive').map(renderAccountButton)}
              </div>

              <div>
                <div className="sticky top-0 z-10 flex items-center gap-2 bg-white px-3 py-1.5 sm:px-4">
                  <span className={`max-w-full truncate text-[10px] font-bold px-2 py-0.5 rounded-full border ${BRANCH_COLORS[selectedBranch] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                    {selectedBranch}
                  </span>
                </div>
                {ACCOUNTS.filter(a => a.branch === selectedBranch).map(renderAccountButton)}
              </div>
            </div>

            <div className="shrink-0 border-t border-gray-100 bg-gray-50 px-3 py-2.5 sm:px-4">
              <p className="break-all text-[11px] text-gray-400">
                Default password: <span className="font-mono font-semibold text-gray-600">Lamtex@2026</span>
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
