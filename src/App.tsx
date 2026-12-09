import {AppProvider, useApp} from './context/AppContext';
import {TopNav} from './components/TopNav';
import {S01Marketplace} from './components/S01Marketplace';
import {S02AuthHub} from './components/S02AuthHub';
import {S03ProduceDetail} from './components/S03ProduceDetail';
import {S04Checkout} from './components/S04Checkout';
import {S05BuyerOrders} from './components/S05BuyerOrders';
import {S06FarmerDashboard} from './components/S06FarmerDashboard';
import {S07AiStudio} from './components/S07AiStudio';
import {S08Messages} from './components/S08Messages';
import {S09ImpactLedger} from './components/S09ImpactLedger';
import {S10Settings} from './components/S10Settings';
import {S11Support} from './components/S11Support';
import {S12AdminConsole} from './components/S12AdminConsole';

function ScreenRouter() {
  const {screen, navigate} = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] dark:bg-[#0E1511] text-[#1C1917] dark:text-[#F5F5F4] transition-colors">
      <TopNav />
      <main className="flex-1">
        {screen === 'S01' && <S01Marketplace />}
        {screen === 'S02' && <S02AuthHub />}
        {screen === 'S03' && <S03ProduceDetail />}
        {screen === 'S04' && <S04Checkout />}
        {screen === 'S05' && <S05BuyerOrders />}
        {screen === 'S06' && <S06FarmerDashboard />}
        {screen === 'S07' && <S07AiStudio />}
        {screen === 'S08' && <S08Messages />}
        {screen === 'S09' && <S09ImpactLedger />}
        {screen === 'S10' && <S10Settings />}
        {screen === 'S11' && <S11Support />}
        {screen === 'S12' && <S12AdminConsole />}
      </main>

      <footer className="border-t border-[#E5E2DC] dark:border-[#28382E] py-6 px-4 sm:px-6 lg:px-8 mb-14 md:mb-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E] dark:text-[#A8A29E]">
          <p>HarvestLink AI · Direct Farm-to-Table Sustainability Marketplace (Interactive Prototype)</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => navigate('S01')} className="hover:underline">
              Marketplace
            </button>
            <button type="button" onClick={() => navigate('S09')} className="hover:underline">
              Impact Ledger
            </button>
            <button type="button" onClick={() => navigate('S11')} className="hover:underline">
              Support & FAQ
            </button>
            <button type="button" onClick={() => navigate('S02')} className="hover:underline">
              Switch Role
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ScreenRouter />
    </AppProvider>
  );
}
