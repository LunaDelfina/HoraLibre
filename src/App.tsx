
import { Routes, Route } from 'react-router-dom';
import Inicio from './screens/Inicio';
import Catalogo from './screens/Catálogo';
import Actividad from './screens/Actividad';
import CargarSaldo from './screens/CargarSaldo';
import Mas from './screens/Mas';
import LayoutConTabBar from './components/common/LayoutConTabBar';
import { HijosProvider } from './context/HijosContext';
import { MovimientosProvider } from './context/MovimientosContext';
import IniciarSesion from './screens/IniciarSesion';

export default function App() {
  return (
    <HijosProvider>
      <MovimientosProvider>
        <div className="min-h-dvh max-w-[430px] mx-auto text-carbon" translate="no">
          <Routes>
            <Route path="/" element={<IniciarSesion />} />
            <Route element={<LayoutConTabBar />}>
              <Route path="/inicio" element={<Inicio />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/cargarsaldo" element={<CargarSaldo />} />
              <Route path="/actividad" element={<Actividad />} />
              <Route path="/mas" element={<Mas />} />
            </Route>
          </Routes>
        </div>
      </MovimientosProvider>
    </HijosProvider>
  );
}
