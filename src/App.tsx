import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from 'react-router-dom';
import Inicio from './screens/Inicio';
import Catalogo from './screens/Catálogo';
import Actividad from './screens/Actividad';
import CargarSaldo from './screens/CargarSaldo';
import Mas from './screens/Mas';
import LayoutConTabBar from './components/common/LayoutConTabBar';
import RutaProtegida from './components/common/RutaProtegida';
import { HijosProvider } from './context/HijosContext';
import { MovimientosProvider } from './context/MovimientosContext';
import IniciarSesion from './screens/IniciarSesion';
import Registrar from './screens/Registrar';

import PasoCuenta from './components/registrar/PasoCuenta'
import PasoEscuela from './components/registrar/PasoEscuela'
import PasoCodigo from './components/registrar/PasoCodigo'

// Se crea una sola vez, fuera del componente, para no reiniciar la navegación en cada render.
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<IniciarSesion />} />
      <Route path="/registro" element={<Registrar />}>
          <Route index element={<Navigate to="escuela" replace />} />
          <Route path="escuela" element={<PasoEscuela />} />
          <Route path="cuenta" element={<PasoCuenta />} />
          <Route path="codigo" element={<PasoCodigo />} />
        </Route>
      <Route element={<RutaProtegida />}>
        <Route element={<LayoutConTabBar />}>
          <Route path="/inicio" element={<Inicio />} /> 
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/cargarsaldo" element={<CargarSaldo />} />
          <Route path="/actividad" element={<Actividad />} />
          <Route path="/mas" element={<Mas />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </>
  )
);

export default function App() {
  return (
    <HijosProvider>
      <MovimientosProvider>
        <div className="min-h-dvh max-w-[430px] mx-auto text-carbon" translate="no">
          <RouterProvider router={router} />
        </div>
      </MovimientosProvider>
    </HijosProvider>
  );
}
