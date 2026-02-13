import React, { useState, useEffect } from 'react';

// --- Types ---

type ViewState = 'dashboard' | 'inventory' | 'audit';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  status: 'critical' | 'low' | 'healthy' | 'out_of_stock' | 'in_stock';
  image: string;
  lastUpdated: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  user: {
    name: string;
    email: string;
    initials: string;
    avatarColor: string;
  };
  action: {
    type: string;
    label: string;
    color: string;
  };
  resourceId: string;
  ip: string;
  details?: any;
}

// --- Mock Data ---

const inventoryData: InventoryItem[] = [
  {
    id: '1',
    name: 'Processador Intel X-Series',
    sku: 'IX-9900K',
    category: 'Electronics',
    stock: 12,
    minStock: 50,
    status: 'critical',
    image: 'https://picsum.photos/id/1/100/100',
    lastUpdated: 'Há 12 minutos'
  },
  {
    id: '2',
    name: 'Placa-mãe Core V2',
    sku: 'CMB-V2-88',
    category: 'Electronics',
    stock: 88,
    minStock: 100,
    status: 'low',
    image: 'https://picsum.photos/id/2/100/100',
    lastUpdated: 'Há 45 minutos'
  },
  {
    id: '3',
    name: 'GPU Tensor Core A100',
    sku: 'NV-A100-X',
    category: 'Hardware',
    stock: 2,
    minStock: 10,
    status: 'critical',
    image: 'https://picsum.photos/id/3/100/100',
    lastUpdated: 'Ontem'
  },
  {
    id: '4',
    name: 'Painel de Controle Digital',
    sku: 'DCP-3000',
    category: 'Hardware',
    stock: 452,
    minStock: 200,
    status: 'healthy',
    image: 'https://picsum.photos/id/4/100/100',
    lastUpdated: '24 Out'
  },
  {
    id: '5',
    name: 'SSD Hyper-X 2TB',
    sku: 'HX-2000-SSD',
    category: 'Eletrônicos',
    stock: 412,
    minStock: 50,
    status: 'in_stock',
    image: 'https://picsum.photos/id/5/100/100',
    lastUpdated: 'Há 2 minutos'
  },
  {
    id: '6',
    name: 'Monitor Dell UltraSharp 27"',
    sku: 'DL-US-4K-27',
    category: 'Eletrônicos',
    stock: 12,
    minStock: 20,
    status: 'low',
    image: 'https://picsum.photos/id/6/100/100',
    lastUpdated: 'Há 45 minutos'
  },
  {
    id: '7',
    name: 'Cadeira Ergonômica',
    sku: 'FUR-ERGO-M1',
    category: 'Suprimentos',
    stock: 0,
    minStock: 5,
    status: 'out_of_stock',
    image: 'https://picsum.photos/id/7/100/100',
    lastUpdated: 'Há 3 horas'
  }
];

const auditLogs: AuditLog[] = [
  {
    id: '1',
    timestamp: '2023-10-27 14:22:10',
    user: { name: 'John Doe', email: 'j.doe@glc.com', initials: 'JD', avatarColor: 'bg-blue-100 text-blue-600' },
    action: { type: 'PO_APPROVED', label: 'PO APPROVED', color: 'bg-green-100 text-green-700' },
    resourceId: 'PO-9920-X',
    ip: '192.168.1.104'
  },
  {
    id: '2',
    timestamp: '2023-10-27 14:18:45',
    user: { name: 'Sarah Al-Fayed', email: 's.fayed@glc.com', initials: 'SA', avatarColor: 'bg-purple-100 text-purple-600' },
    action: { type: 'ITEM_UPDATED', label: 'ITEM UPDATED', color: 'bg-blue-100 text-blue-700' },
    resourceId: 'SKU-4402',
    ip: '10.0.0.12'
  },
  {
    id: '3',
    timestamp: '2023-10-27 13:55:02',
    user: { name: 'Unknown', email: 'FAILED_AUTH_ATTEMPT', initials: '!', avatarColor: 'bg-red-100 text-red-600' },
    action: { type: 'LOGIN_FAILED', label: 'LOGIN FAILED', color: 'bg-red-100 text-red-700' },
    resourceId: 'SYS_AUTH',
    ip: '45.122.3.1'
  },
  {
    id: '4',
    timestamp: '2023-10-27 12:40:22',
    user: { name: 'John Doe', email: 'j.doe@glc.com', initials: 'JD', avatarColor: 'bg-blue-100 text-blue-600' },
    action: { type: 'ROLE_CHANGED', label: 'ROLE CHANGED', color: 'bg-amber-100 text-amber-700' },
    resourceId: 'USR-442',
    ip: '192.168.1.104'
  }
];

// --- Components ---

const StatusBadge = ({ status }: { status: InventoryItem['status'] }) => {
  const styles = {
    critical: 'bg-red-100 text-red-700',
    low: 'bg-amber-100 text-amber-700',
    healthy: 'bg-emerald-100 text-emerald-700',
    in_stock: 'bg-emerald-100 text-emerald-700',
    out_of_stock: 'bg-rose-100 text-rose-700'
  };

  const labels = {
    critical: 'CRÍTICO',
    low: 'ESTOQUE BAIXO',
    healthy: 'SAUDÁVEL',
    in_stock: 'EM ESTOQUE',
    out_of_stock: 'SEM ESTOQUE'
  };

  return (
    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

// --- Layout Components ---

const Sidebar = ({ currentView, setView }: { currentView: ViewState, setView: (v: ViewState) => void }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', icon: 'dashboard', label: 'Painel' },
    { id: 'inventory', icon: 'inventory_2', label: 'Produtos' },
    { id: 'orders', icon: 'shopping_cart', label: 'Pedidos de Compra' },
    { id: 'suppliers', icon: 'local_shipping', label: 'Fornecedores' },
    { id: 'kanban', icon: 'view_kanban', label: 'Kanban' },
    { id: 'integrations', icon: 'extension', label: 'Integrações' },
    { id: 'audit', icon: 'history_edu', label: 'Auditoria' },
  ];

  return (
    <aside 
      className={`${isCollapsed ? 'w-20' : 'w-64'} border-r border-slate-200 bg-white flex flex-col h-screen sticky top-0 shrink-0 z-30 transition-all duration-300 ease-in-out`}
    >
      <div 
        className={`p-6 flex items-center gap-3 cursor-pointer ${isCollapsed ? 'justify-center' : ''}`}
        onClick={() => setIsCollapsed(!isCollapsed)}
        title={isCollapsed ? "Expandir" : "Recolher"}
      >
        <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center text-white shadow-md shadow-blue-200 shrink-0">
          {isCollapsed ? (
             <span className="font-bold text-lg">A</span>
          ) : (
             <span className="material-icons-round text-xl">inventory_2</span>
          )}
        </div>
        {!isCollapsed && (
          <span className="font-extrabold text-xl tracking-tight text-slate-800 whitespace-nowrap overflow-hidden">
            AAGC<span className="text-primary-600">.SaaS</span>
          </span>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-hidden">
        {menuItems.map((item) => {
          const isActive = currentView === item.id || (item.id === 'inventory' && currentView === 'inventory') || (item.id === 'audit' && currentView === 'audit');
          const isTarget = ['dashboard', 'inventory', 'audit'].includes(item.id);
          
          return (
            <button
              key={item.id}
              onClick={() => isTarget && setView(item.id as ViewState)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                isActive 
                  ? 'text-primary-600 bg-blue-50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              } ${isCollapsed ? 'justify-center' : ''}`}
              title={isCollapsed ? item.label : ''}
            >
              <span className={`material-icons-round text-xl ${isActive ? 'text-primary-600' : 'text-slate-400'}`}>
                {item.icon}
              </span>
              {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 mt-auto">
        <button 
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
          title={isCollapsed ? "Configurações" : ''}
        >
          <span className="material-icons-round text-xl text-slate-400">settings</span>
          {!isCollapsed && <span className="whitespace-nowrap">Configurações</span>}
        </button>
      </div>
    </aside>
  );
};

const Header = ({ title, breadcrumb }: { title: string, breadcrumb?: string }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20 shrink-0">
      <div className="flex items-center gap-3 text-sm">
        {breadcrumb && (
          <>
            <span className="text-slate-400">{breadcrumb}</span>
            <span className="text-slate-300">/</span>
          </>
        )}
        <span className="font-semibold text-slate-800">{title}</span>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative group hidden md:block">
          <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg group-focus-within:text-primary-600 transition-colors">search</span>
          <input 
            type="text" 
            placeholder="Pesquisar recursos..." 
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm w-64 focus:ring-2 focus:ring-primary-600 focus:bg-white transition-all outline-none"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative transition-colors">
            <span className="material-icons-round text-xl">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          
          <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800 leading-none">Alex Thompson</p>
              <p className="text-xs text-slate-500 mt-1">Gerente Global</p>
            </div>
            <img 
              src="https://picsum.photos/id/64/100/100" 
              alt="Profile" 
              className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-sm"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

// --- Views ---

const DashboardView = ({ setView }: { setView: (v: ViewState) => void }) => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <Header title="Painel" breadcrumb="Páginas" />
      
      <div className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'VALOR TOTAL EM ESTOQUE', value: 'R$ 2.482.900', trend: '12.5%', icon: 'account_balance_wallet', color: 'bg-blue-50 text-primary-600', trendColor: 'text-emerald-500' },
            { label: 'ITENS CRÍTICOS', value: '42', trend: '! Urgente', icon: 'warning', color: 'bg-red-50 text-red-600', trendColor: 'text-red-500' },
            { label: 'PEDIDOS PENDENTES', value: '18', trend: 'Pendente', icon: 'assignment_late', color: 'bg-amber-50 text-amber-600', trendColor: 'text-slate-400' },
            { label: 'ENVIOS ATIVOS', value: '124', trend: 'Em Rota', icon: 'local_shipping', color: 'bg-emerald-50 text-emerald-600', trendColor: 'text-emerald-500' },
          ].map((kpi, idx) => (
            <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-lg ${kpi.color}`}>
                  <span className="material-icons-round text-xl">{kpi.icon}</span>
                </div>
                <span className={`text-xs font-bold flex items-center gap-1 ${kpi.trendColor}`}>
                  {idx === 0 && <span className="material-icons-round text-xs">trending_up</span>}
                  {idx === 1 && <span className="material-icons-round text-xs">priority_high</span>}
                  {kpi.trend}
                </span>
              </div>
              <p className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">{kpi.label}</p>
              <h3 className="text-2xl font-extrabold mt-1 text-slate-800 tabular-nums">{kpi.value}</h3>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-6 items-start">
          {/* Main Content Area */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            
            {/* Critical Inventory Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
                <h2 className="font-bold text-lg text-slate-800">Saúde do Estoque Crítico</h2>
                <button onClick={() => setView('inventory')} className="text-primary-600 text-sm font-bold hover:underline">Ver Todos os Produtos</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3 pl-8">Nome do Produto</th>
                      <th className="px-6 py-3 text-center">SKU</th>
                      <th className="px-6 py-3 text-center">Em Estoque</th>
                      <th className="px-6 py-3 text-center">Nível Mín.</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {inventoryData.slice(0, 4).map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 pl-8">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200">
                              <img src={item.image} alt="" className="w-full h-full object-cover mix-blend-multiply" />
                            </div>
                            <span className="font-semibold text-slate-700">{item.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center tabular-nums text-slate-500 font-medium text-xs">{item.sku}</td>
                        <td className={`px-6 py-4 text-center tabular-nums font-bold ${item.stock < item.minStock ? 'text-red-600' : 'text-emerald-600'}`}>
                          {item.stock}
                        </td>
                        <td className="px-6 py-4 text-center tabular-nums text-slate-500">{item.minStock}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-slate-400 hover:text-primary-600 transition-colors">
                            <span className="material-icons-round">more_vert</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group">
              <div className="flex items-center justify-between mb-6 relative z-10">
                <h2 className="font-bold text-lg text-slate-800">Rastreador Logístico Global</h2>
                <div className="flex gap-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><span className="w-2 h-2 rounded-full bg-primary-600"></span> Aéreo</span>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Marítimo</span>
                </div>
              </div>
              
              <div className="h-64 bg-slate-100 rounded-lg flex items-center justify-center relative overflow-hidden border border-slate-100">
                 {/* Abstract Map Background Placeholder */}
                 <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg')] bg-cover bg-center grayscale contrast-150"></div>
                 
                 <div className="relative z-10 flex flex-col items-center text-center p-8 bg-white/80 backdrop-blur-sm rounded-xl border border-white/50 shadow-sm">
                    <span className="material-icons-round text-primary-600 text-4xl mb-3">public</span>
                    <p className="text-slate-600 text-sm font-medium max-w-sm">
                      Visão interativa das rotas logísticas. Atualmente monitorando <strong className="text-slate-900">12</strong> envios marítimos e <strong className="text-slate-900">8</strong> aéreos entre regiões.
                    </p>
                 </div>
              </div>
            </div>

          </div>

          {/* Right Column: Actions & Logs */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            
            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h2 className="font-bold text-lg text-slate-800 mb-5">Controle de Operações</h2>
              <div className="space-y-3">
                <button onClick={() => setView('inventory')} className="w-full flex items-center justify-between p-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 group">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/20 rounded-md">
                      <span className="material-icons-round text-xl">psychology</span>
                    </div>
                    <div className="text-left">
                      <p className="font-bold leading-none text-sm">Analisar Estoque</p>
                      <p className="text-[10px] opacity-80 mt-1.5 uppercase tracking-widest font-bold">Executar Diagnóstico com IA</p>
                    </div>
                  </div>
                  <span className="material-icons-round group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>

                <button className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg hover:border-primary-600 hover:bg-white transition-all group">
                  <div className="flex items-center gap-4 text-slate-800">
                    <div className="p-2 bg-white rounded-md border border-slate-200 text-primary-600 group-hover:text-primary-700 group-hover:border-primary-100">
                      <span className="material-icons-round text-xl">add_shopping_cart</span>
                    </div>
                    <div className="text-left">
                      <p className="font-bold leading-none text-sm">Novo Pedido de Compra</p>
                      <p className="text-[10px] text-slate-500 mt-1.5 uppercase tracking-widest font-bold">Aquisição Manual</p>
                    </div>
                  </div>
                  <span className="material-icons-round text-slate-400 group-hover:text-primary-600 transition-colors">add</span>
                </button>
              </div>
            </div>

            {/* Audit Logs */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 bg-white">
                <h2 className="font-bold text-lg text-slate-800">Log de Auditoria do Sistema</h2>
              </div>
              <div className="p-6 space-y-8 max-h-[500px] overflow-y-auto scrollbar-hide">
                
                {[
                  { title: 'PO #2844 Aprovado', desc: 'O sistema aprovou automaticamente a reposição de 150 unidades de SSD com base na previsão de demanda.', time: 'há 12 minutos', icon: 'check_circle', color: 'bg-emerald-100 text-emerald-600' },
                  { title: 'Alerta de Estoque: Nível Baixo', desc: 'O SKU IX-9900K caiu abaixo da margem de segurança (12 unidades restantes).', time: 'há 45 minutos', icon: 'report_problem', color: 'bg-red-100 text-red-600' },
                  { title: 'Novo Fornecedor Adicionado', desc: "Sarah Jenkins adicionou 'Global Tech Components' ao diretório de fornecedores.", time: 'há 2 horas', icon: 'person', color: 'bg-blue-100 text-blue-600' },
                  { title: 'Sincronização com ERP', desc: 'Sincronização diária concluída com sucesso. 4.200 registros atualizados.', time: 'há 5 horas', icon: 'sync', color: 'bg-slate-100 text-slate-500' }
                ].map((log, idx, arr) => (
                  <div key={idx} className="flex gap-4 relative">
                    {idx !== arr.length - 1 && (
                      <div className="absolute left-[15px] top-8 bottom-[-32px] w-[2px] bg-slate-100"></div>
                    )}
                    <div className={`w-8 h-8 rounded-full ${log.color} flex items-center justify-center flex-shrink-0 z-10 ring-4 ring-white`}>
                      <span className="material-icons-round text-sm font-bold">{log.icon}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{log.title}</p>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{log.desc}</p>
                      <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tabular-nums tracking-wider">{log.time}</p>
                    </div>
                  </div>
                ))}
                
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
                 <button onClick={() => setView('audit')} className="text-xs font-bold text-slate-500 hover:text-primary-600 uppercase tracking-widest transition-colors">Ver Todos os Logs</button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

const InventoryView = ({ onBack }: { onBack: () => void }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // Simulate toast appearing after a few seconds
    const timer = setTimeout(() => setShowToast(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <div className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors mr-1"
            title="Voltar ao Painel"
          >
            <span className="material-icons-round">arrow_back</span>
          </button>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Gestão de Produtos</h1>
          <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-500 rounded uppercase tracking-wider">Tenant: Global-Logistics-v4</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-600 hover:bg-primary-100 font-bold text-sm rounded-lg transition-colors border border-primary-200"
          >
            <span className="material-icons-round text-lg">psychology</span>
            Analisar Estoque
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white hover:bg-primary-700 font-bold text-sm rounded-lg shadow-sm transition-all">
            <span className="material-icons-round text-lg">add</span>
            Adicionar Item
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1"></div>
           <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
             <img src="https://picsum.photos/id/64/100/100" alt="User" />
           </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0">
          {/* Filters Toolbar */}
          <section className="p-4 bg-white border-b border-slate-200 flex flex-wrap gap-3 items-center sticky top-0 z-10">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 material-icons-round text-lg">search</span>
              <input 
                type="text" 
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-primary-600 focus:border-primary-600 outline-none transition-all placeholder:text-slate-400" 
                placeholder="Buscar por nome, SKU ou categoria..." 
              />
            </div>
            
            <div className="flex items-center gap-3">
              <select className="text-sm bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:ring-1 focus:ring-primary-600 outline-none text-slate-600 font-medium">
                <option>Todas as Categorias</option>
                <option>Eletrônicos</option>
                <option>Hardware</option>
                <option>Suprimentos</option>
              </select>
              
              <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-white">
                <button className="px-4 py-2 text-xs font-bold bg-primary-600 text-white">Todos</button>
                <button className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 border-l border-slate-200">Estoque Baixo</button>
                <button className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 border-l border-slate-200">Sem Estoque</button>
              </div>

              <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                <span className="material-icons-round text-sm">calendar_today</span>
                Últimos 30 Dias
              </button>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg border border-transparent hover:border-slate-200"><span className="material-icons-round text-lg">filter_list</span></button>
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg border border-transparent hover:border-slate-200"><span className="material-icons-round text-lg">file_download</span></button>
            </div>
          </section>

          {/* Table */}
          <div className="flex-1 overflow-auto p-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="w-12 text-center py-3"><input type="checkbox" className="rounded border-slate-300 text-primary-600 focus:ring-primary-500" /></th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-primary-600 group">
                      <div className="flex items-center gap-1">Nome do Item <span className="material-icons-round text-xs opacity-0 group-hover:opacity-100 transition-opacity">arrow_upward</span></div>
                    </th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">SKU</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Categoria</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Estoque Atual</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Estoque Mín</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Última Atualização</th>
                    <th className="w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inventoryData.map((item) => (
                    <tr key={item.id} className="group hover:bg-slate-50 transition-colors">
                      <td className="text-center py-3"><input type="checkbox" className="rounded border-slate-300 text-primary-600 focus:ring-primary-500" /></td>
                      <td className="px-6 py-3"><span className="text-sm font-semibold text-slate-800">{item.name}</span></td>
                      <td className="px-6 py-3"><code className="text-[11px] bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-600 border border-slate-200">{item.sku}</code></td>
                      <td className="px-6 py-3"><span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded-full">{item.category}</span></td>
                      <td className={`px-6 py-3 text-right font-bold text-sm ${item.stock < item.minStock ? 'text-red-600' : 'text-slate-700'}`}>{item.stock}</td>
                      <td className="px-6 py-3 text-right text-xs text-slate-500">{item.minStock}</td>
                      <td className="px-6 py-3 text-center">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-400 font-medium">{item.lastUpdated}</td>
                      <td className="px-6 py-3 text-right">
                         <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-1">
                           <button className="p-1.5 hover:bg-slate-200 rounded text-slate-500"><span className="material-icons-round text-sm">edit</span></button>
                           <button className="p-1.5 hover:bg-slate-200 rounded text-slate-500"><span className="material-icons-round text-sm">history</span></button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                 <div className="text-xs text-slate-500">Linhas por página: <strong>25</strong></div>
                 <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 mr-2">1-7 de 1.244 itens</span>
                    <button className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded hover:bg-slate-100 text-slate-500"><span className="material-icons-round text-sm">chevron_left</span></button>
                    <button className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded hover:bg-slate-100 text-slate-500"><span className="material-icons-round text-sm">chevron_right</span></button>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Analysis Sidebar (Drawer) */}
        <div className={`w-[400px] bg-white border-l border-slate-200 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out z-30 absolute right-0 top-0 bottom-0 ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
           <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
             <h2 className="text-lg font-bold text-slate-800">Resultados da Análise de Estoque</h2>
             <button onClick={() => setDrawerOpen(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"><span className="material-icons-round text-lg">close</span></button>
           </div>
           
           <div className="flex-1 overflow-auto p-6 space-y-6">
              <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-2 opacity-10"><span className="material-icons-round text-6xl text-primary-600">psychology</span></div>
                 <div className="flex items-center gap-2 mb-3 relative z-10">
                   <span className="material-icons-round text-primary-600 text-sm">lightbulb</span>
                   <h3 className="font-bold text-xs text-primary-700 uppercase tracking-widest">Recomendação Principal</h3>
                 </div>
                 <p className="text-sm text-slate-700 leading-relaxed relative z-10">
                   Com base na velocidade atual de vendas, o item <span className="font-bold underline decoration-red-300 decoration-2">DL-US-4K-27</span> atingirá o estoque zero crítico em <span className="text-rose-600 font-bold bg-rose-50 px-1 rounded">4 dias</span>. Recomendamos a recompra de 30 unidades imediatamente.
                 </p>
              </div>

              <div className="space-y-4">
                 <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Logs de Automação</h4>
                 
                 <div className="flex gap-4 items-start p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
                    <div>
                       <p className="text-sm font-bold text-slate-700">Dados históricos carregados</p>
                       <p className="text-xs text-slate-500 mt-0.5">Últimos 12 meses de registros de vendas analisados.</p>
                    </div>
                 </div>

                 <div className="flex gap-4 items-start p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                    <div className="w-2 h-2 rounded-full bg-primary-600 mt-2 shadow-[0_0_8px_rgba(19,127,236,0.4)]"></div>
                    <div>
                       <p className="text-sm font-bold text-slate-700">Correspondência de Prazo de Entrega</p>
                       <p className="text-xs text-slate-500 mt-0.5">Verificando tempos de envio atuais do porto de origem.</p>
                    </div>
                 </div>
              </div>
           </div>
           
           <div className="p-6 border-t border-slate-200 bg-slate-50">
             <button className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg shadow-lg shadow-blue-200 hover:bg-primary-700 hover:shadow-xl transition-all flex justify-center items-center gap-2">
               <span>Gerar Pedidos de Compra Automaticamente</span>
             </button>
           </div>
        </div>

        {/* BullMQ Toast */}
        <div className={`fixed bottom-8 right-8 w-96 bg-white border border-slate-200 shadow-2xl rounded-xl p-4 flex items-start gap-4 transform transition-all duration-500 z-40 ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-none">
            <span className="material-icons-round text-primary-600 animate-spin">sync</span>
          </div>
          <div className="flex-1">
             <div className="flex items-center justify-between mb-1">
               <span className="text-sm font-bold text-slate-800">Tarefa BullMQ: #8821-INV</span>
               <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 font-bold rounded">Em execução</span>
             </div>
             <p className="text-xs text-slate-500 mb-3">Simulando sugestões de reposição de estoque usando previsão de demanda por IA...</p>
             <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
               <div className="bg-primary-600 h-full w-[65%] rounded-full animate-pulse"></div>
             </div>
          </div>
          <button onClick={() => setShowToast(false)} className="text-slate-300 hover:text-slate-500"><span className="material-icons-round text-sm">close</span></button>
        </div>
      </div>
    </div>
  );
};

const AuditView = ({ setView }: { setView: (v: ViewState) => void }) => {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 sticky top-0 z-20">
        <div className="flex items-center gap-4">
           <button 
            onClick={() => setView('dashboard')}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors mr-1"
            title="Voltar ao Painel"
           >
            <span className="material-icons-round">arrow_back</span>
           </button>
           <div className="bg-primary-600 p-1.5 rounded-lg flex items-center justify-center shadow-lg shadow-blue-200">
             <span className="material-icons-round text-white text-xl">security</span>
           </div>
           <div>
             <h1 className="text-lg font-bold leading-none text-slate-900">AAGC-SaaS</h1>
             <p className="text-xs text-slate-500 font-medium">Comando de Segurança e Auditoria</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="hidden md:flex flex-col items-end mr-2">
             <span className="text-sm font-bold text-slate-800">Admin Global</span>
             <span className="text-[10px] text-primary-700 bg-primary-50 px-1.5 py-0.5 rounded border border-primary-100 font-bold tracking-wide">ROOT_PRIVILEGES</span>
           </div>
           <img src="https://picsum.photos/id/64/100/100" alt="Admin" className="w-9 h-9 rounded-full border border-slate-200" />
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
         {/* Mini Sidebar */}
         <aside className="w-16 border-r border-slate-200 bg-white flex flex-col items-center py-6 gap-8 shrink-0">
            <button onClick={() => setView('dashboard')} className="text-slate-400 hover:text-primary-600 transition-colors" title="Painel"><span className="material-icons-round">dashboard</span></button>
            <button onClick={() => setView('inventory')} className="text-slate-400 hover:text-primary-600 transition-colors" title="Produtos"><span className="material-icons-round">inventory_2</span></button>
            <button className="text-slate-400 hover:text-primary-600 transition-colors"><span className="material-icons-round">shopping_cart</span></button>
            <button className="text-primary-600 bg-blue-50 p-2 rounded-lg" title="Auditoria"><span className="material-icons-round">policy</span></button>
            <div className="mt-auto">
              <button className="text-slate-400 hover:text-primary-600 transition-colors"><span className="material-icons-round">settings</span></button>
            </div>
         </aside>

         <section className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 bg-white border-b border-slate-200 flex flex-wrap items-center gap-4 shadow-sm z-10">
               <div className="flex-1 min-w-[200px]">
                  <label className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 block tracking-wider">Organização</label>
                  <div className="relative">
                     <select className="w-full bg-slate-50 border-slate-200 rounded-md text-sm focus:ring-1 focus:ring-primary-600 focus:border-primary-600 py-2 pl-9 font-medium text-slate-700 appearance-none">
                        <option>ORG-7729 (Global Logistics Corp)</option>
                     </select>
                     <span className="material-icons-round absolute left-2.5 top-2 text-slate-400 text-lg">business</span>
                     <span className="material-icons-round absolute right-3 top-2.5 text-slate-400 text-sm pointer-events-none">expand_more</span>
                  </div>
               </div>

               <div className="w-56">
                  <label className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 block tracking-wider">Período</label>
                  <div className="relative">
                     <input type="text" defaultValue="20 Out - 27 Out, 2023" className="w-full bg-slate-50 border-slate-200 rounded-md text-sm py-2 pl-9 font-medium text-slate-700" />
                     <span className="material-icons-round absolute left-2.5 top-2 text-slate-400 text-lg">calendar_today</span>
                  </div>
               </div>

               <div className="flex-1 min-w-[200px]">
                  <label className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 block tracking-wider">Buscar Recurso</label>
                  <div className="relative">
                     <input type="text" placeholder="ex: INV-9902 ou usuario@corp.com" className="w-full bg-slate-50 border-slate-200 rounded-md text-sm py-2 pl-9 font-medium text-slate-700 placeholder:text-slate-400" />
                     <span className="material-icons-round absolute left-2.5 top-2 text-slate-400 text-lg">search</span>
                  </div>
               </div>

               <div className="flex items-end gap-2 pt-6">
                 <button className="bg-primary-600 text-white text-sm font-bold px-4 py-2 rounded-md hover:bg-primary-700 transition-colors shadow-sm flex items-center gap-2">
                   <span className="material-icons-round text-sm">filter_alt</span> Aplicar
                 </button>
                 <button className="bg-white text-slate-600 text-sm font-bold px-4 py-2 rounded-md hover:bg-slate-50 transition-colors border border-slate-200 flex items-center gap-2">
                   <span className="material-icons-round text-sm">file_download</span> Exportar
                 </button>
               </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-50 p-6">
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                 <table className="w-full border-collapse text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                       <tr>
                          <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Data/Hora</th>
                          <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Usuário/Identidade</th>
                          <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Categoria da Ação</th>
                          <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">ID do Recurso</th>
                          <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Endereço IP</th>
                          <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Detalhes</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                       {auditLogs.map((log) => (
                         <tr key={log.id} onClick={() => setSelectedLog(log)} className={`group cursor-pointer transition-colors ${selectedLog?.id === log.id ? 'bg-blue-50' : 'hover:bg-slate-50'} ${log.action.type === 'LOGIN_FAILED' ? 'border-l-4 border-l-red-500 bg-red-50/10' : ''}`}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-600 font-mono">{log.timestamp}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                               <div className="flex items-center">
                                  <div className={`h-8 w-8 rounded flex items-center justify-center font-bold text-xs mr-3 ${log.user.avatarColor}`}>
                                    {log.user.initials === '!' ? <span className="material-icons-round text-sm">warning</span> : log.user.initials}
                                  </div>
                                  <div>
                                     <p className="text-sm font-bold text-slate-800">{log.user.name}</p>
                                     <p className={`text-[10px] ${log.action.type === 'LOGIN_FAILED' ? 'text-red-400' : 'text-slate-400'}`}>{log.user.email}</p>
                                  </div>
                               </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                               <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-opacity-20 ${log.action.color} border-current`}>
                                 {log.action.label}
                               </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-primary-600 font-medium">{log.resourceId}</td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-mono ${log.action.type === 'LOGIN_FAILED' ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{log.ip}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                               <button className="text-slate-300 hover:text-primary-600 transition-colors">
                                  <span className="material-icons-round">code</span>
                               </button>
                            </td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
            </div>
            
            <footer className="h-12 border-t border-slate-200 bg-white px-6 flex items-center justify-between shrink-0 text-xs text-slate-500">
               <span>Mostrando 1 a 50 de 12.842 registros</span>
               <div className="flex items-center gap-1">
                  <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 hover:border-primary-600 hover:text-primary-600"><span className="material-icons-round text-sm">chevron_left</span></button>
                  <button className="w-7 h-7 flex items-center justify-center rounded bg-primary-600 text-white font-bold shadow-sm">1</button>
                  <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 text-slate-600 font-bold hover:border-primary-600 hover:text-primary-600">2</button>
                  <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 text-slate-600 font-bold hover:border-primary-600 hover:text-primary-600">3</button>
                  <span className="px-2">...</span>
                  <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 text-slate-600 font-bold hover:border-primary-600 hover:text-primary-600">257</button>
                  <button className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 hover:border-primary-600 hover:text-primary-600"><span className="material-icons-round text-sm">chevron_right</span></button>
               </div>
            </footer>
         </section>

         {/* Detail Sidebar */}
         <aside className={`w-[480px] border-l border-slate-200 bg-white flex flex-col shadow-2xl z-20 transition-transform duration-300 ${selectedLog ? 'translate-x-0' : 'translate-x-full'} absolute right-0 top-0 bottom-0`}>
            {selectedLog && (
              <>
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
                   <div className="flex items-center gap-2">
                      <span className="material-icons-round text-primary-600">data_object</span>
                      <h2 className="font-bold text-sm tracking-tight text-slate-800">Detalhes da Auditoria</h2>
                   </div>
                   <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-600"><span className="material-icons-round">close</span></button>
                </div>
                
                <div className="p-5 overflow-y-auto flex-1 space-y-8">
                   <div>
                      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Metadados do Evento</h3>
                      <div className="grid grid-cols-2 gap-3">
                         <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <p className="text-[10px] text-slate-400 uppercase font-bold">Ator</p>
                            <p className="text-sm font-bold text-slate-700 mt-1">{selectedLog.user.name}</p>
                         </div>
                         <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <p className="text-[10px] text-slate-400 uppercase font-bold">Recurso</p>
                            <p className="text-sm font-bold text-slate-700 mt-1">{selectedLog.resourceId}</p>
                         </div>
                      </div>
                   </div>

                   <div>
                      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Comparação de Estado</h3>
                      <div className="space-y-4">
                         {/* Before State */}
                         <div>
                            <div className="flex items-center justify-between mb-2 px-1">
                               <span className="text-xs font-bold text-slate-500 uppercase">Antes</span>
                               <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-mono font-bold">JSON</span>
                            </div>
                            <div className="bg-slate-900 rounded-lg p-4 text-xs font-mono leading-relaxed text-blue-200 overflow-x-auto shadow-inner">
<pre>{`{
  "item_id": "${selectedLog.resourceId}",
  "stock_level": 450,
  "status": "AVAILABLE",
  "location": "WH-NORTH-B2",
  "updated_at": "2023-10-25T10:00:00Z"
}`}</pre>
                            </div>
                         </div>
                         
                         <div className="flex justify-center -my-3 relative z-10">
                            <div className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-4 border-white">
                               <span className="material-icons-round text-lg">arrow_downward</span>
                            </div>
                         </div>

                         {/* After State */}
                         <div>
                            <div className="flex items-center justify-between mb-2 px-1">
                               <span className="text-xs font-bold text-emerald-600 uppercase">Depois (Atual)</span>
                               <span className="text-[10px] bg-emerald-50 px-1.5 py-0.5 rounded text-emerald-600 font-mono font-bold border border-emerald-100">MODIFICADO</span>
                            </div>
                            <div className="bg-slate-900 rounded-lg p-4 text-xs font-mono leading-relaxed text-blue-200 overflow-x-auto shadow-inner border border-emerald-500/30 ring-1 ring-emerald-500/20">
<pre>{`{
  "item_id": "${selectedLog.resourceId}",
  "stock_level": `}<span className="text-emerald-400 font-bold bg-emerald-500/10 px-0.5 rounded">525</span>{`,
  "status": "AVAILABLE",
  "location": "WH-NORTH-B2",
  "updated_at": "${selectedLog.timestamp.replace(' ', 'T')}Z"
}`}</pre>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="pt-6 border-t border-slate-100">
                      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Contexto da Requisição</h3>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                         <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                            <span className="text-xs text-slate-500 font-medium">Método</span>
                            <span className="text-xs font-mono font-bold text-primary-600 bg-blue-50 px-2 py-0.5 rounded">PATCH</span>
                         </div>
                         <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                            <span className="text-xs text-slate-500 font-medium">User Agent</span>
                            <span className="text-xs font-mono text-slate-600">Chrome 118.0.0 (MacOS)</span>
                         </div>
                         <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-500 font-medium">ID de Rastreio</span>
                            <span className="text-xs font-mono text-slate-600">TR-8812-9902-AC</span>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-3">
                   <button className="flex-1 bg-primary-600 text-white text-xs font-bold py-3 rounded-lg shadow-sm hover:bg-primary-700 transition-colors">Gerar PDF</button>
                   <button className="flex-1 bg-white border border-slate-300 text-slate-700 text-xs font-bold py-3 rounded-lg shadow-sm hover:bg-slate-50 transition-colors">Sinalizar Incidente</button>
                </div>
              </>
            )}
         </aside>
      </div>
    </div>
  );
};

// --- App Container ---

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      {currentView === 'dashboard' && <Sidebar currentView={currentView} setView={setCurrentView} />}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        {currentView === 'dashboard' && <DashboardView setView={setCurrentView} />}
        {currentView === 'inventory' && (
          <div className="absolute inset-0 z-50 bg-white">
            <div className="h-full flex flex-col">
              <aside className="hidden"> {/* Inventory view has its own structure in screenshot, potentially collapsed sidebar or no sidebar */} </aside>
              <div className="flex h-full">
                 {/* Reusing mini sidebar for Inventory as per industry standard when drilling down, or full sidebar */}
                 {/* For fidelity to screenshot 2: It has a mini sidebar */}
                 <aside className="w-16 border-r border-slate-200 bg-white flex flex-col items-center py-6 gap-8 shrink-0">
                    <button onClick={() => setCurrentView('dashboard')} className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200 mb-2">A</button>
                    <nav className="flex flex-col gap-6">
                      <button onClick={() => setCurrentView('dashboard')} className="text-slate-400 hover:text-primary-600"><span className="material-icons-round">dashboard</span></button>
                      <button className="text-primary-600 bg-blue-50 p-2 rounded-lg"><span className="material-icons-round">inventory_2</span></button>
                      <button className="text-slate-400 hover:text-primary-600"><span className="material-icons-round">local_shipping</span></button>
                      <button className="text-slate-400 hover:text-primary-600"><span className="material-icons-round">analytics</span></button>
                      <button className="text-slate-400 hover:text-primary-600"><span className="material-icons-round">settings</span></button>
                    </nav>
                 </aside>
                 <div className="flex-1 relative">
                    <InventoryView onBack={() => setCurrentView('dashboard')} />
                    {/* Floating Back Button for Demo purposes if needed, but sidebar handles it */}
                 </div>
              </div>
            </div>
          </div>
        )}
        {currentView === 'audit' && (
           <div className="absolute inset-0 z-50 bg-white">
              <AuditView setView={setCurrentView} />
              {/* Add a way to go back in AuditView logic via sidebar */}
           </div>
        )}
      </main>
    </div>
  );
}