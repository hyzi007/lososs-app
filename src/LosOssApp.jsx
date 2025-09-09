import React, { useState, useEffect } from 'react';
import { Search, Home, Archive, HelpCircle, Bell, Sun, User, ShoppingCart, Filter, ChevronDown, Menu, X, Minus, Plus, Check, Eye, Sparkles ,Play} from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';

// Mock data pro losy v obchodě
const losyData = [
  {
    id: '1234567890',
    nazev: 'VELKÁ ZLATÁ TRUHLA II',
    cena: 100,
    maxVyhra: 3000000,
    image: 'vzt2-thumb.png'
  },
  {
    id: '2345678901',
    nazev: 'MAXI ZLATÁ TRUHLA',
    cena: 200,
    maxVyhra: 8000000,
    image: 'maxi-zlata-truhla-thumb.png'
  },
  {
    id: '3456789012',
    nazev: 'JEDNOROŽEC',
    cena: 100,
    maxVyhra: 3000000,
    image: 'jednorozec-thumb.png'
  },
  {
    id: '4567890123',
    nazev: 'VELKÁ ZLATÁ TRUHLA',
    cena: 100,
    maxVyhra: 300000,
    image: 'velka-zlata-truhla-thumb.jpg'
  },
  {
    id: '5678901234',
    nazev: 'ZLATÁ TRUHLA',
    cena: 50,
    maxVyhra: 1500000,
    image: 'zlata-truhla-thumb.jpg'
  },
];



const LosOssApp = () => {
  const [activeMenu, setActiveMenu] = useState('explore');
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cenaRange, setCenaRange] = useState([5, 200]);
  const [vyhraRange, setVyhraRange] = useState([10000, 8000000]);
  const [stackLosov, setStackLosov] = useState([]); // Zakoupené losy
  const [selectedHistory, setSelectedHistory] = useState([]);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [detailLos, setDetailLos] = useState(null); // Pro modal
  const [scratchingLos, setScratchingLos] = useState(null); // Pro animaci stírání
  const [wallet, setWallet] = useState(10000); // Začínáme s 10 000 Kč
  const [isDarkMode, setIsDarkMode] = useState(true); // Dark/Light theme

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Generování náhodného ID pro každý zakoupený los
  const generateLosId = () => {
    return Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
  };

  // Simulace stření losu s náhodným výsledkem
  const scratcLos = (losId) => {
    setScratchingLos(losId);
    
    // Toast při začátku stírání
    toast.info(
      `🪙 Stírám los...\n⏳ Počkejte na výsledek`,
      {
        position: "bottom-center",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      }
    );
    
    setTimeout(() => {
      const isWinning = Math.random() < 0.3; // 30% šance na výhru
      let vyhra = 0;
      
      if (isWinning) {
        const los = stackLosov.find(l => l.uniqueId === losId);
        if (los) {
          // Výhra mezi 10% a 100% max výhry
          const minVyhra = Math.floor(los.maxVyhra * 0.1);
          const maxVyhra = los.maxVyhra;
          vyhra = Math.floor(Math.random() * (maxVyhra - minVyhra) + minVyhra);
          
          // Přičti výhru do peněženky
          setWallet(prev => prev + vyhra);
          
          // Toast pro výhru
          toast.success(
            `🎉 GRATULUJEME!\n💰 Vyhráli jste: ${vyhra.toLocaleString()} Kč\n🦀 Nový zůstatek: ${(wallet + vyhra).toLocaleString()} Kč\n🎫 Los ID: ${losId}`,
            {
              position: "bottom-center",
              autoClose: 5000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            }
          );
        }
      } else {
        // Toast pro nevýhru
        toast.error(
          `😞 Bohužel nevyhráli jste\n🎫 Los ID: ${losId}\n🍀 Zkuste štěstí příště!`,
          {
            position: "bottom-center",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          }
        );
      }

      setStackLosov(prev => prev.map(los => 
        los.uniqueId === losId 
          ? { 
              ...los, 
              stav: isWinning ? 'vyherní' : 'nevyherní',
              vyhra: isWinning ? vyhra : 0,
              datumSetreni: new Date().toLocaleString('cs-CZ')
            }
          : los
      ));
      
      setScratchingLos(null);
    }, 2000);
  };

  // Počet nesetřených losů pro badge
  const nesetreneLosy = stackLosov.filter(los => los.stav === 'nesetreny').length;

  const filteredLosy = losyData.filter(los => 
    los.nazev.toLowerCase().includes(searchTerm.toLowerCase()) &&
    los.cena >= cenaRange[0] && los.cena <= cenaRange[1] &&
    los.maxVyhra >= vyhraRange[0] && los.maxVyhra <= vyhraRange[1]
  );

  const nejhranejiLosy = losyData.slice(0, 3);

  const koupit = (los, pocet = 1) => {
    const celkovaCena = los.cena * pocet;
    
    // Zkontroluj, jestli má dostatek peněz
    if (wallet < celkovaCena) {
      const chybi = celkovaCena - wallet;
      toast.error(
        `💸 Nedostatek peněz!\n💰 Potřebujete: ${celkovaCena.toLocaleString()} Kč\n🦀 Máte: ${wallet.toLocaleString()} Kč\n❌ Chybí: ${chybi.toLocaleString()} Kč`,
        {
          position: "bottom-center",
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        }
      );
      return;
    }
    
    // Odečti peníze z peněženky
    setWallet(prev => prev - celkovaCena);
    
    const newLosy = [];
    for (let i = 0; i < pocet; i++) {
      newLosy.push({
        ...los,
        uniqueId: generateLosId(),
        stav: 'nesetreny',
        datumNakupu: new Date().toLocaleString('cs-CZ'),
        vyhra: 0
      });
    }
    setStackLosov(prev => [...prev, ...newLosy]);
    
    // Toast notifikace o úspěšném nákupu
    toast.success(
      `🎫 Úspěšný nákup!\n📦 ${pocet}x ${los.nazev}\n💰 Cena: ${celkovaCena.toLocaleString()} Kč\n🦀 Zůstatek: ${(wallet - celkovaCena).toLocaleString()} Kč`,
      {
        position: "bottom-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      }
    );
  };

  const toggleHistorySelection = (uniqueId) => {
    setSelectedHistory(prev => 
      prev.includes(uniqueId) 
        ? prev.filter(item => item !== uniqueId)
        : [...prev, uniqueId]
    );
  };

  const selectAllHistory = () => {
    const nesetreneLosy = stackLosov.filter(los => los.stav === 'nesetreny').map(los => los.uniqueId);
    setSelectedHistory(nesetreneLosy);
  };

  const scratchSelected = () => {
    const pocetLosov = selectedHistory.length;
    
    toast.info(
      `🪙 Stírám ${pocetLosov} losů...\n⏳ Počkejte na výsledky`,
      {
        position: "bottom-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      }
    );
    
    let celkovaVyhra = 0;
    let pocetVyhernich = 0;
    
    selectedHistory.forEach((uniqueId, index) => {
      setTimeout(() => {
        const isWinning = Math.random() < 0.3;
        let vyhra = 0;
        
        if (isWinning) {
          const los = stackLosov.find(l => l.uniqueId === uniqueId);
          if (los) {
            const minVyhra = Math.floor(los.maxVyhra * 0.1);
            const maxVyhra = los.maxVyhra;
            vyhra = Math.floor(Math.random() * (maxVyhra - minVyhra) + minVyhra);
            setWallet(prev => prev + vyhra);
            celkovaVyhra += vyhra;
            pocetVyhernich++;
          }
        }

        setStackLosov(prev => prev.map(los => 
          los.uniqueId === uniqueId 
            ? { 
                ...los, 
                stav: isWinning ? 'vyherní' : 'nevyherní',
                vyhra: isWinning ? vyhra : 0,
                datumSetreni: new Date().toLocaleString('cs-CZ')
              }
            : los
        ));
        
        // Toast se zobrazí po setření posledního losu
        if (index === selectedHistory.length - 1) {
          setTimeout(() => {
            if (pocetVyhernich > 0) {
              toast.success(
                `🎉 Hromadné stírání dokončeno!\n🏆 Výherních losů: ${pocetVyhernich}/${pocetLosov}\n💰 Celková výhra: ${celkovaVyhra.toLocaleString()} Kč`,
                {
                  position: "bottom-center",
                  autoClose: 6000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                }
              );
            } else {
              toast.error(
                `😞 Hromadné stírání dokončeno\n❌ Žádný los nevyhrál\n🍀 Zkuste štěstí příště!`,
                {
                  position: "bottom-center",
                  autoClose: 4000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                }
              );
            }
          }, 500);
        }
      }, Math.random() * 2000 + index * 300);
    });
    
    setSelectedHistory([]);
  };

  // Seskupení losů podle datumu pro timeline s formátováním datumu
  const timelineData = stackLosov.reduce((acc, los) => {
    try {
      // Parsování českého datumu (dd.mm.yyyy hh:mm:ss)
      const datumStr = los.datumNakupu.split(' ')[0]; // Vezmi jen datum bez času "18.8.2025"
      const [den, mesic, rok] = datumStr.split('.');
      
      // Vytvoř datum objekt
      const datum = new Date(parseInt(rok), parseInt(mesic) - 1, parseInt(den));
      
      // Zkontroluj, jestli je datum validní
      if (isNaN(datum.getTime())) {
        throw new Error('Invalid date');
      }
      
      const formattedDatum = datum.toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
      
      if (!acc[formattedDatum]) acc[formattedDatum] = [];
      acc[formattedDatum].push(los);
    } catch (error) {
      console.log('Date parsing error:', error, 'Original date:', los.datumNakupu);
      // Fallback - použij dnešní datum
      const dnes = new Date();
      const formattedDatum = dnes.toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
      if (!acc[formattedDatum]) acc[formattedDatum] = [];
      acc[formattedDatum].push(los);
    }
    return acc;
  }, {});

  const SidebarContent = () => (
    <>
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
          <img src="ecasino.svg" alt="ecasino.cz" width={200} />
        </h1>
        
        {/* Peněženka */}
        <div className="mt-4 bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 rounded-xl p-3 border border-yellow-400/30">
          <div className="text-yellow-400 text-sm font-semibold">Peněženka</div>
          <div className="text-yellow-400 text-lg font-bold">{wallet.toLocaleString()} Kč</div>
          <button 
            onClick={() => {
              setWallet(prev => prev + 1000);
              toast.success(
                `💰 Peněženka doplněna!\n➕ Přidáno: 1 000 Kč\n🦀 Nový zůstatek: ${(wallet + 1000).toLocaleString()} Kč`,
                {
                  position: "bottom-center",
                  autoClose: 2000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                }
              );
            }}
            className="mt-2 w-full bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 text-xs py-1 rounded-lg transition-colors"
          >
            + Doplnit 1000 Kč
          </button>
        </div>
      </div>
      
      <nav className="flex-1 px-4">
        <div className="space-y-2">
          <button
            onClick={() => setActiveMenu('explore')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeMenu === 'explore' 
                ? 'bg-blue-600/20 text-yellow-400 backdrop-blur-sm' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Home size={20} />
            <span>Explore</span>
          </button>
          
          <button
            onClick={() => setActiveMenu('organize')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeMenu === 'organize' 
                ? 'bg-blue-600/20 text-yellow-400 backdrop-blur-sm' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Archive size={20} />
            <span>Organize</span>
            {nesetreneLosy > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                {nesetreneLosy}
              </span>
            )}
          </button>
        </div>
      </nav>
      
      <div className="p-4 space-y-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <HelpCircle size={20} />
          <span>Help</span>
        </button>
        
        <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <Bell size={20} />
          <span>Updates</span>
        </button>
        
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
        >
          <Sun size={20} />
          <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
        
        <div className="relative">
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <User size={20} />
            <span>Username</span>
            <ChevronDown size={16} className="ml-auto" />
          </button>
          
          {userDropdownOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-slate-800/90 backdrop-blur-md rounded-xl border border-slate-700/50 p-2">
              <button className="w-full px-4 py-2 text-left text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                Account Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const LosCard = ({ los, inStack = false, uniqueId = null }) => {
    const [pocet, setPocet] = useState(1);
    const actualLos = inStack ? stackLosov.find(l => l.uniqueId === uniqueId) : los;
    
    return (
      <div className={`bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 overflow-hidden transition-all hover:transform hover:scale-105 ${
        actualLos?.stav === 'nevyherní' ? 'opacity-60' : ''
      }`}>
        <div className="relative">
          <img 
            src={actualLos.image} 
            alt={actualLos.nazev}
            className="w-full h-40 object-cover"
          />
          {actualLos?.stav === 'vyherní' && (
            <div className="absolute top-2 right-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-2 py-1 rounded-lg text-sm font-bold">
              +{actualLos.vyhra?.toLocaleString()} Kč
            </div>
          )}
          {actualLos?.stav === 'nevyherní' && (
            <div className="absolute inset-0 bg-red-900/50 flex items-center justify-center">
              <span className="text-white font-bold">Nevýherní</span>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <h3 className="text-white font-semibold mb-2">{actualLos.nazev}</h3>
          {inStack && (
            <div className="text-xs text-gray-400 mb-2">
              ID: {uniqueId}
            </div>
          )}
          <div className="text-sm text-gray-400 mb-3">
            <div>Cena: {actualLos.cena} Kč</div>
            <div>Max. výhra: {actualLos.maxVyhra?.toLocaleString()} Kč</div>
          </div>
          
          {!inStack && (
            <>
              <div className="flex items-center gap-2 mb-3">
                <button 
                  onClick={() => setPocet(Math.max(1, pocet - 1))}
                  className="bg-slate-700 hover:bg-slate-600 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="text-white font-semibold px-4">{pocet}</span>
                <button 
                  onClick={() => setPocet(pocet + 1)}
                  className="bg-slate-700 hover:bg-slate-600 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
              
              {(() => {
                const celkovaCena = actualLos.cena * pocet;
                const maDostatekPenez = wallet >= celkovaCena;
                
                return (
                  <>
                    <div className="text-xs text-gray-400 mb-2">
                      Celkem: {celkovaCena.toLocaleString()} Kč
                    </div>
                    <button
                      onClick={() => koupit(los, pocet)}
                      disabled={!maDostatekPenez}
                      className={`w-full font-semibold py-2 rounded-xl transition-all flex items-center justify-center gap-2 ${
                        maDostatekPenez 
                          ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black hover:from-yellow-300 hover:to-yellow-500'
                          : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <Play size={16} />
                      {maDostatekPenez ? 'Hraj' : 'Nedostatek peněz'}
                    </button>
                  </>
                );
              })()}
            </>
          )}

          {inStack && (
            <div className="space-y-2">
              {actualLos?.stav === 'nesetreny' && (
                <button
                  onClick={() => scratcLos(uniqueId)}
                  disabled={scratchingLos === uniqueId}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-2 rounded-xl hover:from-green-400 hover:to-green-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Sparkles size={16} />
                  {scratchingLos === uniqueId ? 'Stírám...' : 'Setřít'}
                </button>
              )}
              
              <button
                onClick={() => setDetailLos(actualLos)}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Eye size={16} />
                Detail
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const ExploreContent = () => (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6">
        <div className="relative mb-8">
          <div className="relative bg-slate-800/30 backdrop-blur-lg rounded-2xl border border-slate-700/30 shadow-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Vyhledat los..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent pl-12 pr-12 py-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded-2xl"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
          
          {/* Živé výsledky vyhledávání */}
          {searchTerm && (
            <div className="mt-4 bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-4 max-h-60 overflow-y-auto">
              <h3 className="text-white font-semibold mb-3">Výsledky vyhledávání ({filteredLosy.length})</h3>
              <div className="space-y-2">
                {filteredLosy.slice(0, 5).map(los => (
                  <div key={los.id} className="flex items-center gap-3 p-2 hover:bg-slate-700/30 rounded-lg transition-colors">
                    <img src={los.image} alt={los.nazev} className="w-10 h-10 object-cover rounded" />
                    <div className="flex-1">
                      <div className="text-white text-sm font-medium">{los.nazev}</div>
                      <div className="text-gray-400 text-xs">{los.cena} Kč • Max. {los.maxVyhra.toLocaleString()} Kč</div>
                    </div>
                  </div>
                ))}
                {filteredLosy.length > 5 && (
                  <div className="text-gray-400 text-xs text-center pt-2">
                    +{filteredLosy.length - 5} dalších výsledků
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Nejhranější losy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {nejhranejiLosy.map(los => (
              <LosCard key={los.id} los={los} />
            ))}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Filter size={20} className="text-gray-400" />
            <span className="text-white font-semibold">Filtry</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-4">
              <label className="text-white font-semibold mb-3 block">
                Cena losu: {cenaRange[0]} - {cenaRange[1]} Kč
              </label>
              <div className="relative h-8 flex items-center px-3">
                {/* Pozadí track */}
                <div className="absolute w-full h-2 bg-gray-600 rounded-full"></div>
                
                {/* Aktivní část */}
                <div 
                  className="absolute h-2 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full z-10"
                  style={{
                    left: `${3 + ((cenaRange[0] - 5) / (200 - 5)) * (100 - 6)}%`,
                    width: `${((cenaRange[1] - cenaRange[0]) / (200 - 5)) * (100 - 6)}%`
                  }}
                ></div>
                
                {/* Min handle */}
                <div 
                  className="absolute w-5 h-5 bg-yellow-400 border-2 border-white rounded-full shadow-lg cursor-pointer z-20"
                  style={{
                    left: `${3 + ((cenaRange[0] - 5) / (200 - 5)) * (100 - 6)}%`,
                    transform: 'translateX(-50%)'
                  }}
                ></div>
                
                {/* Max handle */}
                <div 
                  className="absolute w-5 h-5 bg-yellow-600 border-2 border-white rounded-full shadow-lg cursor-pointer z-20"
                  style={{
                    left: `${3 + ((cenaRange[1] - 5) / (200 - 5)) * (100 - 6)}%`,
                    transform: 'translateX(-50%)'
                  }}
                ></div>
                
                {/* Input pro min - pouze v levé polovině */}
                <input
                  type="range"
                  min="5"
                  max="200"
                  value={cenaRange[0]}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value <= cenaRange[1]) {
                      setCenaRange([value, cenaRange[1]]);
                    }
                  }}
                  className="absolute h-full opacity-0 cursor-pointer z-30"
                  style={{
                    left: '0%',
                    width: `${3 + ((cenaRange[1] - 5) / (200 - 5)) * (100 - 6) + 3}%`
                  }}
                />
                
                {/* Input pro max - pouze v pravé polovině */}
                <input
                  type="range"
                  min="5"
                  max="200"
                  value={cenaRange[1]}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value >= cenaRange[0]) {
                      setCenaRange([cenaRange[0], value]);
                    }
                  }}
                  className="absolute h-full opacity-0 cursor-pointer z-30"
                  style={{
                    left: `${3 + ((cenaRange[0] - 5) / (200 - 5)) * (100 - 6) - 3}%`,
                    right: '0%'
                  }}
                />
              </div>
            </div>
            
            <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-4">
              <label className="text-white font-semibold mb-3 block">
                Max. výhra: {vyhraRange[0].toLocaleString()} - {vyhraRange[1].toLocaleString()} Kč
              </label>
              <div className="relative h-8 flex items-center px-3">
                {/* Pozadí track */}
                <div className="absolute w-full h-2 bg-gray-600 rounded-full"></div>
                
                {/* Aktivní část */}
                <div 
                  className="absolute h-2 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full z-10"
                  style={{
                    left: `${3 + ((vyhraRange[0] - 10000) / (8000000 - 10000)) * (100 - 6)}%`,
                    width: `${((vyhraRange[1] - vyhraRange[0]) / (8000000 - 10000)) * (100 - 6)}%`
                  }}
                ></div>
                
                {/* Min handle */}
                <div 
                  className="absolute w-5 h-5 bg-yellow-400 border-2 border-white rounded-full shadow-lg cursor-pointer z-20"
                  style={{
                    left: `${3 + ((vyhraRange[0] - 10000) / (8000000 - 10000)) * (100 - 6)}%`,
                    transform: 'translateX(-50%)'
                  }}
                ></div>
                
                {/* Max handle */}
                <div 
                  className="absolute w-5 h-5 bg-yellow-600 border-2 border-white rounded-full shadow-lg cursor-pointer z-20"
                  style={{
                    left: `${3 + ((vyhraRange[1] - 10000) / (8000000 - 10000)) * (100 - 6)}%`,
                    transform: 'translateX(-50%)'
                  }}
                ></div>
                
                {/* Input pro min - pouze v levé polovině */}
                <input
                  type="range"
                  min="10000"
                  max="8000000"
                  step="10000"
                  value={vyhraRange[0]}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value <= vyhraRange[1]) {
                      setVyhraRange([value, vyhraRange[1]]);
                    }
                  }}
                  className="absolute h-full opacity-0 cursor-pointer z-30"
                  style={{
                    left: '0%',
                    width: `${3 + ((vyhraRange[1] - 10000) / (8000000 - 10000)) * (100 - 6) + 3}%`
                  }}
                />
                
                {/* Input pro max - pouze v pravé polovině */}
                <input
                  type="range"
                  min="10000"
                  max="8000000"
                  step="10000"
                  value={vyhraRange[1]}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value >= vyhraRange[0]) {
                      setVyhraRange([vyhraRange[0], value]);
                    }
                  }}
                  className="absolute h-full opacity-0 cursor-pointer z-30"
                  style={{
                    left: `${3 + ((vyhraRange[0] - 10000) / (8000000 - 10000)) * (100 - 6) - 3}%`,
                    right: '0%'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Všechny losy</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredLosy.map(los => (
              <LosCard key={los.id} los={los} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const OrganizeContent = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Timeline Historie</h2>
          {stackLosov.filter(los => los.stav === 'nesetreny').length > 0 && (
            <button
              onClick={selectAllHistory}
              className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl transition-colors"
            >
              Select All
            </button>
          )}
        </div>
        
        {selectedHistory.length > 0 && (
          <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-4 mb-4">
            <div className="flex items-center justify-between">
              <span className="text-white">Selected: {selectedHistory.length}</span>
              <button 
                onClick={scratchSelected}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold px-6 py-2 rounded-xl hover:from-green-400 hover:to-green-500 transition-all flex items-center gap-2"
              >
                <Sparkles size={16} />
                Scratch All
              </button>
            </div>
          </div>
        )}
      </div>

      {Object.keys(timelineData).length === 0 ? (
        <div className="text-center text-gray-400 py-16">
          <Archive size={48} className="mx-auto mb-4 opacity-50" />
          <p>Zatím nemáte žádné zakoupené losy</p>
          <p className="text-sm">Přejděte do Explore a zakupte si nějaké losy</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(timelineData).reverse().map(([datum, losy]) => (
            <div key={datum} className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                {datum}
                <span className="text-sm text-gray-400">({losy.length} losů)</span>
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                {losy.map(los => (
                  <div 
                    key={los.uniqueId}
                    className={`relative transition-all ${
                      selectedHistory.includes(los.uniqueId) 
                        ? 'ring-2 ring-yellow-400' 
                        : ''
                    }`}
                  >
                    <div 
                      onClick={() => los.stav === 'nesetreny' && toggleHistorySelection(los.uniqueId)}
                      className={`bg-slate-700/40 backdrop-blur-md rounded-xl border border-slate-600/50 overflow-hidden ${
                        los.stav === 'nevyherní' ? 'opacity-50' : ''
                      } ${los.stav === 'nesetreny' ? 'cursor-pointer' : ''}`}
                    >
                      <img 
                        src={los.image} 
                        alt={los.nazev}
                        className="w-full h-20 object-cover"
                      />
                      <div className="p-2">
                        <div className="text-xs text-white font-semibold truncate">{los.nazev}</div>
                        <div className="text-xs text-gray-400">ID: {los.uniqueId}</div>
                        {los.stav === 'vyherní' && (
                          <div className="text-xs text-yellow-400 font-bold">+{los.vyhra?.toLocaleString()} Kč</div>
                        )}
                        {los.stav === 'nevyherní' && (
                          <div className="text-xs text-red-400">Nevýherní</div>
                        )}
                        {los.stav === 'nesetreny' && (
                          <div className="text-xs text-blue-400">Nesetřený</div>
                        )}
                      </div>
                    </div>
                    
                    {/* Tlačítka pro akce */}
                    <div className="absolute bottom-1 right-1 flex gap-1">
                      {/* Tlačítko Setřít pro nesetřené losy */}
                      {los.stav === 'nesetreny' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            scratcLos(los.uniqueId);
                          }}
                          disabled={scratchingLos === los.uniqueId}
                          className="bg-green-600/80 hover:bg-green-500 text-white text-xs px-2 py-1 rounded-lg transition-colors flex items-center gap-1 backdrop-blur-sm disabled:opacity-50"
                        >
                          <Sparkles size={10} />
                          {scratchingLos === los.uniqueId ? 'Stírám...' : 'Setřít'}
                        </button>
                      )}
                      
                      {/* Tlačítko Detail */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailLos(los);
                        }}
                        className="bg-slate-700/80 hover:bg-slate-600 text-white text-xs px-2 py-1 rounded-lg transition-colors flex items-center gap-1 backdrop-blur-sm"
                      >
                        <Eye size={10} />
                        Detail
                      </button>
                    </div>
                    
                    {selectedHistory.includes(los.uniqueId) && (
                      <div className="absolute inset-0 bg-yellow-400/20 rounded-xl flex items-center justify-center">
                        <Check size={20} className="text-yellow-400" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const StackLosov = () => (
    <div className="w-80 bg-slate-900/60 backdrop-blur-md border-l border-slate-700/50 flex flex-col">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-2 mb-4">
          <Archive size={20} className="text-yellow-400" />
          <h3 className="text-white font-semibold">Organize</h3>
          <span className="text-sm text-gray-400">({stackLosov.length})</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {stackLosov.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <Archive className="mx-auto mb-2 opacity-50" size={32} />
            <p className="text-sm">Žádné zakoupené losy</p>
          </div>
        ) : (
          stackLosov.slice().reverse().map(los => (
            <div key={los.uniqueId} className="bg-slate-800/40 backdrop-blur-md rounded-xl border border-slate-700/50 p-3">
              <div className="flex gap-3">
                <img 
                  src={los.image} 
                  alt={los.nazev}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-white font-semibold text-sm truncate">{los.nazev}</div>
                  <div className="text-xs text-gray-400">ID: {los.uniqueId}</div>
                  <div className="text-xs text-gray-400">{los.cena} Kč</div>
                  
                  {los.stav === 'vyherní' && (
                    <div className="text-xs text-yellow-400 font-bold">+{los.vyhra?.toLocaleString()} Kč</div>
                  )}
                  {los.stav === 'nevyherní' && (
                    <div className="text-xs text-red-400">Nevýherní</div>
                  )}
                  {los.stav === 'nesetreny' && (
                    <div className="text-xs text-blue-400">Nesetřený</div>
                  )}
                  
                  <div className="flex gap-1 mt-2">
                    {los.stav === 'nesetreny' && (
                      <button 
                        onClick={() => scratcLos(los.uniqueId)}
                        disabled={scratchingLos === los.uniqueId}
                        className="bg-green-600 hover:bg-green-500 text-white text-xs px-2 py-1 rounded transition-colors disabled:opacity-50 flex items-center gap-1"
                      >
                        <Sparkles size={10} />
                        {scratchingLos === los.uniqueId ? 'Stírám...' : 'Setřít'}
                      </button>
                    )}
                    <button 
                      onClick={() => setDetailLos(los)}
                      className="bg-slate-700 hover:bg-slate-600 text-white text-xs px-2 py-1 rounded transition-colors flex items-center gap-1"
                    >
                      <Eye size={10} />
                      Detail
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  // Modal pro detail losu
  const LosDetailModal = () => {
    if (!detailLos) return null;

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="bg-slate-800/90 backdrop-blur-md rounded-3xl border border-slate-700/50 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">{detailLos.nazev}</h2>
              <button
                onClick={() => setDetailLos(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="mb-6">
              <img 
                src={detailLos.image} 
                alt={detailLos.nazev}
                className="w-full h-64 object-cover rounded-2xl"
              />
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-700/40 rounded-xl p-4">
                  <div className="text-gray-400 text-sm">ID Losu</div>
                  <div className="text-white font-semibold">{detailLos.uniqueId}</div>
                </div>
                <div className="bg-slate-700/40 rounded-xl p-4">
                  <div className="text-gray-400 text-sm">Cena</div>
                  <div className="text-white font-semibold">{detailLos.cena} Kč</div>
                </div>
                <div className="bg-slate-700/40 rounded-xl p-4">
                  <div className="text-gray-400 text-sm">Max. výhra</div>
                  <div className="text-white font-semibold">{detailLos.maxVyhra?.toLocaleString()} Kč</div>
                </div>
                <div className="bg-slate-700/40 rounded-xl p-4">
                  <div className="text-gray-400 text-sm">Stav</div>
                  <div className={`font-semibold ${
                    detailLos.stav === 'vyherní' ? 'text-yellow-400' :
                    detailLos.stav === 'nevyherní' ? 'text-red-400' : 'text-blue-400'
                  }`}>
                    {detailLos.stav === 'vyherní' ? 'Výherní' :
                     detailLos.stav === 'nevyherní' ? 'Nevýherní' : 'Nesetřený'}
                  </div>
                </div>
              </div>
              
              {detailLos.vyhra > 0 && (
                <div className="bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 rounded-xl p-4 border border-yellow-400/30">
                  <div className="text-yellow-400 text-sm">Výhra</div>
                  <div className="text-yellow-400 font-bold text-2xl">+{detailLos.vyhra?.toLocaleString()} Kč</div>
                </div>
              )}
              
              <div className="text-gray-400 text-sm">
                <div>Zakoupeno: {detailLos.datumNakupu}</div>
                {detailLos.datumSetreni && (
                  <div>Setřeno: {detailLos.datumSetreni}</div>
                )}
              </div>
              
              {detailLos.stav === 'nesetreny' && (
                <button
                  onClick={() => {
                    scratcLos(detailLos.uniqueId);
                    setDetailLos(null);
                  }}
                  disabled={scratchingLos === detailLos.uniqueId}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 rounded-xl hover:from-green-400 hover:to-green-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Sparkles size={20} />
                  Setřít los
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isMobile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
        {/* Mobile Header */}
        <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
              LosOss
            </h1>
            <div className="flex items-center gap-3">
              {/* Mobilní peněženka */}
              <div className="bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 rounded-lg px-3 py-1 border border-yellow-400/30">
                <div className="text-yellow-400 text-sm font-bold">{wallet.toLocaleString()} Kč</div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white p-2"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
          
          {/* Mobile Search */}
          <div className="relative mt-4">
            <div className="relative bg-slate-800/30 backdrop-blur-lg rounded-xl border border-slate-700/30">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Vyhledat los..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent pl-10 pr-10 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded-xl"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-50 flex flex-col">
            <div className="p-4 border-b border-slate-700/50">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                  LosOss
                </h1>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white p-2"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <SidebarContent />
          </div>
        )}

        {/* Mobile Content */}
        <div className="pb-20">
          {activeMenu === 'explore' ? <ExploreContent /> : <OrganizeContent />}
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-md border-t border-slate-700/50">
          <div className="grid grid-cols-2 gap-4 p-4">
            <button
              onClick={() => setActiveMenu('explore')}
              className={`flex flex-col items-center gap-1 py-2 rounded-xl transition-all ${
                activeMenu === 'explore' 
                  ? 'bg-blue-600/20 text-yellow-400' 
                  : 'text-gray-400'
              }`}
            >
              <Home size={20} />
              <span className="text-xs">Explore</span>
            </button>
            
            <button
              onClick={() => setActiveMenu('organize')}
              className={`relative flex flex-col items-center gap-1 py-2 rounded-xl transition-all ${
                activeMenu === 'organize' 
                  ? 'bg-blue-600/20 text-yellow-400' 
                  : 'text-gray-400'
              }`}
            >
              <Archive size={20} />
              <span className="text-xs">Organize</span>
              {nesetreneLosy > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold min-w-[20px] text-center">
                  {nesetreneLosy}
                </span>
              )}
            </button>
          </div>
        </div>

        <LosDetailModal />
        
        {/* Toast Container */}
        <ToastContainer
          position="bottom-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
          toastStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #475569',
            color: '#f1f5f9'
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex">
      {/* Desktop Sidebar */}
      <div className="w-64 bg-slate-900/60 backdrop-blur-md border-r border-slate-700/50 flex flex-col">
        <SidebarContent />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {activeMenu === 'explore' ? <ExploreContent /> : <OrganizeContent />}
        {activeMenu === 'explore' && <StackLosov />}
      </div>

      <LosDetailModal />
      
      {/* Toast Container */}
      <ToastContainer
        position="bottom-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        toastStyle={{
          backgroundColor: '#1e293b',
          border: '1px solid #475569',
          color: '#f1f5f9'
        }}
      />
    </div>
  );
};

export default LosOssApp;