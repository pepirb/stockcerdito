import React, { useState, useEffect, useMemo } from 'react';
import {
  Store,
  ClipboardList,
  TrendingDown,
  Settings,
  ChevronLeft,
  Save,
  Clock,
  AlertCircle,
  CheckCircle2,
  ListOrdered,
  PlusCircle,
  Trash2,
  UserCircle2,
  Loader2,
  Cloud,
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  addDoc,
} from 'firebase/firestore';

// --- CONFIGURACIÓN FIREBASE ---
const misClavesFirebase = {
  apiKey: 'AIzaSyDPw50vIFW8AGVftiE6wY5oMHc8tSjLw9Y',
  authDomain: 'stockcerdoestirado.firebaseapp.com',
  projectId: 'stockcerdoestirado',
  storageBucket: 'stockcerdoestirado.firebasestorage.app',
  messagingSenderId: '634384762548',
  appId: '1:634384762548:web:03a0d3522e4eff93f739e1',
  measurementId: 'G-MRFJ0LFKMB',
};

// Detecta automáticamente si está en la Vista Previa de aquí o en tu Vercel
const firebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : misClavesFirebase;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId =
  typeof __app_id !== 'undefined' && __app_id ? __app_id : 'cerdo-estirado-app';

// --- DATOS INICIALES (Para poblar la BD la primera vez) ---
const CATEGORIES = ['Materia Prima', 'Bebidas', 'Limpieza', 'Insumos'];
const UOM_OPTIONS = [
  'kg',
  'g',
  'L',
  'ml',
  'u',
  'maple',
  'caja',
  'cajas',
  'barril',
  'bolsa',
  'paquete',
  'rollo',
  'porción',
];

const INITIAL_PRODUCTS = [
  {
    id: 'p1',
    name: 'Carne',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 5,
  },
  {
    id: 'p2',
    name: 'Cerdo',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 5,
  },
  {
    id: 'p3',
    name: 'Pechuga XL',
    category: 'Materia Prima',
    unit: 'u',
    minStock: 10,
  },
  {
    id: 'p4',
    name: 'Tiritas',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 5,
  },
  {
    id: 'p5',
    name: 'Pechuga Mini',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 5,
  },
  {
    id: 'p6',
    name: 'Papas Kids',
    category: 'Materia Prima',
    unit: 'u',
    minStock: 10,
  },
  {
    id: 'p7',
    name: 'Pan Mini',
    category: 'Materia Prima',
    unit: 'u',
    minStock: 50,
  },
  {
    id: 'p8',
    name: 'Pan XL',
    category: 'Materia Prima',
    unit: 'u',
    minStock: 30,
  },
  {
    id: 'p9',
    name: 'Repollo',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 2,
  },
  {
    id: 'p10',
    name: 'Mayo Normal',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 2,
  },
  {
    id: 'p11',
    name: 'Mayo Picante',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 1,
  },
  {
    id: 'p12',
    name: 'Mayo Especial',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 1,
  },
  {
    id: 'p13',
    name: 'Salsa BBQ',
    category: 'Materia Prima',
    unit: 'L',
    minStock: 2,
  },
  {
    id: 'p14',
    name: 'Ketchup',
    category: 'Materia Prima',
    unit: 'L',
    minStock: 2,
  },
  {
    id: 'p15',
    name: 'Cond/Papas',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 1,
  },
  {
    id: 'p16',
    name: 'Harina',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 5,
  },
  {
    id: 'p17',
    name: 'Huevo',
    category: 'Materia Prima',
    unit: 'maple',
    minStock: 2,
  },
  {
    id: 'p18',
    name: 'Papa Palha',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 2,
  },
  {
    id: 'p19',
    name: 'Sal',
    category: 'Materia Prima',
    unit: 'kg',
    minStock: 5,
  },
  {
    id: 'p20',
    name: 'Papas Fritas',
    category: 'Materia Prima',
    unit: 'cajas',
    minStock: 10,
  },
  {
    id: 'p21',
    name: 'Aceite',
    category: 'Materia Prima',
    unit: 'L',
    minStock: 10,
  },
  {
    id: 'b1',
    name: 'Coca Normal',
    category: 'Bebidas',
    unit: 'u',
    minStock: 24,
  },
  { id: 'b2', name: 'Coca Zero', category: 'Bebidas', unit: 'u', minStock: 24 },
  {
    id: 'b3',
    name: 'Sprite Normal',
    category: 'Bebidas',
    unit: 'u',
    minStock: 12,
  },
  {
    id: 'b4',
    name: 'Fanta Piña',
    category: 'Bebidas',
    unit: 'u',
    minStock: 12,
  },
  {
    id: 'b5',
    name: 'Agua con Gas',
    category: 'Bebidas',
    unit: 'u',
    minStock: 20,
  },
  {
    id: 'b6',
    name: 'Agua sin Gas',
    category: 'Bebidas',
    unit: 'u',
    minStock: 20,
  },
  {
    id: 'b7',
    name: 'Michelob Lata',
    category: 'Bebidas',
    unit: 'u',
    minStock: 48,
  },
  {
    id: 'b8',
    name: 'Corona Normal',
    category: 'Bebidas',
    unit: 'u',
    minStock: 24,
  },
  {
    id: 'b9',
    name: 'Barril Skol',
    category: 'Bebidas',
    unit: 'barril',
    minStock: 2,
  },
  { id: 'b10', name: 'Hielo', category: 'Bebidas', unit: 'bolsa', minStock: 5 },
  {
    id: 'b11',
    name: 'Vasos Pilsen',
    category: 'Bebidas',
    unit: 'u',
    minStock: 50,
  },
  {
    id: 'l1',
    name: 'Detergente',
    category: 'Limpieza',
    unit: 'L',
    minStock: 2,
  },
  { id: 'l2', name: 'Esponja', category: 'Limpieza', unit: 'u', minStock: 5 },
  {
    id: 'l3',
    name: 'Bolsa p/Basura',
    category: 'Limpieza',
    unit: 'paquete',
    minStock: 5,
  },
  { id: 'l4', name: 'Alcohol', category: 'Limpieza', unit: 'L', minStock: 2 },
  { id: 'l5', name: 'Antigrasa', category: 'Limpieza', unit: 'L', minStock: 2 },
  { id: 'l6', name: 'Lavandina', category: 'Limpieza', unit: 'L', minStock: 2 },
  {
    id: 'l7',
    name: 'Guantes',
    category: 'Limpieza',
    unit: 'caja',
    minStock: 1,
  },
  {
    id: 'i1',
    name: 'Bandejas 500g',
    category: 'Insumos',
    unit: 'u',
    minStock: 100,
  },
  {
    id: 'i2',
    name: 'Bobina Ticket',
    category: 'Insumos',
    unit: 'u',
    minStock: 5,
  },
  {
    id: 'i3',
    name: 'Bolsa Delivery',
    category: 'Insumos',
    unit: 'u',
    minStock: 200,
  },
  {
    id: 'i4',
    name: 'Papel Aluminio',
    category: 'Insumos',
    unit: 'rollo',
    minStock: 2,
  },
  {
    id: 'i5',
    name: 'Servilletas',
    category: 'Insumos',
    unit: 'paquete',
    minStock: 10,
  },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [view, setView] = useState('landing');
  const [branch, setBranch] = useState(null);

  // Estado sincronizado con Firebase
  const [products, setProducts] = useState([]);
  const [inventoryRecords, setInventoryRecords] = useState([]);

  // 1. Inicializar Autenticación
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error('Error de autenticación:', error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Sincronizar datos con Firestore
  useEffect(() => {
    if (!user) return;

    // Colecciones públicas (compartidas entre sucursales y gerencia)
    const productsRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'products'
    );
    const recordsRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'records'
    );

    // Escuchar Productos
    const unsubProducts = onSnapshot(
      productsRef,
      (snapshot) => {
        if (snapshot.empty && products.length === 0) {
          // Sembrar base de datos si está vacía
          INITIAL_PRODUCTS.forEach((p) => {
            setDoc(doc(productsRef, p.id), p);
          });
        } else {
          const loadedProducts = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          // Ordenar un poco para consistencia (por categoría)
          loadedProducts.sort(
            (a, b) =>
              CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category)
          );
          setProducts(loadedProducts);
        }
      },
      (error) => console.error('Error cargando productos:', error)
    );

    // Escuchar Reportes
    const unsubRecords = onSnapshot(
      recordsRef,
      (snapshot) => {
        const loadedRecords = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        // Ordenar por fecha (más antiguos primero, luego invertiremos en UI)
        loadedRecords.sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        );
        setInventoryRecords(loadedRecords);
        setLoading(false); // Datos listos
      },
      (error) => console.error('Error cargando reportes:', error)
    );

    return () => {
      unsubProducts();
      unsubRecords();
    };
  }, [user]);

  // Funciones para Firebase
  const updateProductSetting = async (id, field, value) => {
    // Actualización optimista local
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
    // Guardar en Nube
    await updateDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'products', id),
      { [field]: value }
    );
  };

  const addProduct = async (newProduct) => {
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'products', newProduct.id),
      newProduct
    );
  };

  const deleteProduct = async (id) => {
    // Usamos modal personalizado en vez de confirm nativo (reglas del iframe)
    await deleteDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'products', id)
    );
  };

  const saveRecord = async (record) => {
    await addDoc(
      collection(db, 'artifacts', appId, 'public', 'data', 'records'),
      record
    );
  };

  // Navegación
  const goToLanding = () => {
    setView('landing');
    setBranch(null);
  };
  const goToBranch = (selectedBranch) => {
    setBranch(selectedBranch);
    setView('branch');
  };
  const goToManager = () => setView('manager');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-teal-600">
        <Loader2 className="animate-spin mb-4" size={48} />
        <h2 className="text-xl font-bold text-slate-700">
          Conectando a la nube...
        </h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-teal-200">
      <header className="bg-teal-600 text-white p-4 shadow-md flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          {view !== 'landing' && (
            <button
              onClick={goToLanding}
              className="hover:bg-teal-700 p-1.5 rounded-lg transition-colors"
            >
              <ChevronLeft size={22} />
            </button>
          )}
          <Store size={24} className="text-teal-100" />
          <h1 className="text-xl font-bold tracking-wide">
            CERDO ESTIRADO{' '}
            <span className="font-light text-teal-200 opacity-80">| STOCK</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 bg-teal-800/40 px-3 py-1.5 rounded-full text-[11px] font-bold text-teal-50 border border-teal-500/30 tracking-wider uppercase shadow-inner">
            <Cloud size={14} className="text-teal-300" /> Sincronizado
          </div>
          {branch && (
            <span className="font-bold bg-teal-800/50 backdrop-blur-sm border border-teal-500/30 px-4 py-1.5 rounded-full text-sm shadow-inner">
              {branch}
            </span>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-6">
        {view === 'landing' && (
          <Landing onSelectBranch={goToBranch} onSelectManager={goToManager} />
        )}

        {view === 'branch' && (
          <BranchForm
            branch={branch}
            products={products}
            records={inventoryRecords}
            onUpdateProduct={updateProductSetting}
            onSave={async (record) => {
              await saveRecord(record);
              goToLanding();
            }}
          />
        )}

        {view === 'manager' && (
          <ManagerDashboard
            products={products}
            onUpdateProduct={updateProductSetting}
            onAddProduct={addProduct}
            onDeleteProduct={deleteProduct}
            records={inventoryRecords}
          />
        )}
      </main>
    </div>
  );
}

// --- VISTA 1: LANDING ---
function Landing({ onSelectBranch, onSelectManager }) {
  return (
    <div className="flex flex-col items-center justify-center mt-8 md:mt-12 space-y-10 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">
          Bienvenido al Sistema
        </h2>
        <p className="text-slate-500 text-lg">
          Selecciona tu área para comenzar
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <button
          onClick={() => onSelectBranch('BOUTIQUE')}
          className="flex flex-col items-center p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all border border-slate-100 group"
        >
          <div className="bg-teal-50 p-5 rounded-2xl mb-5 group-hover:bg-teal-600 transition-colors duration-300">
            <Store size={42} className="text-teal-600 group-hover:text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-800">BOUTIQUE</span>
          <span className="text-sm text-slate-500 mt-2 font-medium">
            Cargar inventario
          </span>
        </button>

        <button
          onClick={() => onSelectBranch('MARISCAL')}
          className="flex flex-col items-center p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all border border-slate-100 group"
        >
          <div className="bg-teal-50 p-5 rounded-2xl mb-5 group-hover:bg-teal-600 transition-colors duration-300">
            <Store size={42} className="text-teal-600 group-hover:text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-800">MARISCAL</span>
          <span className="text-sm text-slate-500 mt-2 font-medium">
            Cargar inventario
          </span>
        </button>
      </div>

      <div className="w-full max-w-2xl pt-6">
        <button
          onClick={onSelectManager}
          className="w-full flex items-center justify-center p-6 bg-slate-800 text-white rounded-3xl shadow-md hover:bg-slate-900 hover:shadow-xl transition-all group"
        >
          <div className="bg-slate-700/50 p-3 rounded-xl mr-4 group-hover:bg-teal-500/20 transition-colors">
            <TrendingDown
              size={28}
              className="text-teal-400 group-hover:text-teal-300"
            />
          </div>
          <div className="text-left">
            <span className="block text-xl font-bold">Panel de Gerencia</span>
            <span className="block text-sm text-slate-400 mt-1">
              Supervisar alertas y configurar catálogo
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}

// --- VISTA 2: FORMULARIO SUCURSAL ---
function BranchForm({ branch, products, records, onUpdateProduct, onSave }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [shift, setShift] = useState('Noche');
  const [responsible, setResponsible] = useState(''); // NUENO ESTADO: Nombre del Encargado
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);

  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const branchRecords = records.filter((r) => r.branch === branch);
    const lastRecord =
      branchRecords.length > 0 ? branchRecords[branchRecords.length - 1] : null;

    setFormData((prevData) => {
      const newData = { ...prevData };
      let hasChanges = false;

      products.forEach((p) => {
        if (!newData[p.id]) {
          const carryoverStock =
            lastRecord && lastRecord.data[p.id]
              ? lastRecord.data[p.id].final
              : '';
          newData[p.id] = {
            initial: carryoverStock,
            entryQty: '',
            entryTime: '',
            final: '',
          };
          hasChanges = true;
        }
      });

      return hasChanges ? newData : prevData;
    });
  }, [branch, products, records]);

  const handleInputChange = (productId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], [field]: value },
    }));
  };

  const handleSubmit = async () => {
    if (!responsible.trim()) {
      setErrorMsg(
        'Por favor, ingresa el nombre del encargado/a antes de guardar.'
      );
      return;
    }
    setErrorMsg('');
    setIsSaving(true);

    const record = {
      branch,
      date,
      shift,
      responsible: responsible.trim(),
      timestamp: new Date().toISOString(),
      data: formData,
    };

    await onSave(record);
    setIsSaving(false);
  };

  const currentProducts = products.filter((p) => p.category === activeCategory);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      {/* Mensaje de Error (si falta el nombre) */}
      {errorMsg && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 flex items-center gap-3 shadow-sm animate-in slide-in-from-top-2">
          <AlertCircle size={20} className="shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Controles Superiores */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col">
          <label className="flex items-center h-5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Fecha
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-11 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 text-slate-700 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        <div className="flex flex-col">
          <label className="flex items-center h-5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Turno
          </label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="h-11 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 text-slate-700 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          >
            <option value="Día">Día</option>
            <option value="Noche">Noche</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className="flex items-center gap-1.5 h-5 text-xs font-bold text-teal-600 uppercase tracking-wider mb-2">
            <UserCircle2 size={16} /> Encargado/a *
          </label>
          <input
            type="text"
            placeholder="Tu nombre aquí..."
            value={responsible}
            onChange={(e) => setResponsible(e.target.value)}
            className="h-11 w-full bg-teal-50/50 border border-teal-200 rounded-xl px-4 text-teal-800 placeholder-teal-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all font-semibold"
          />
        </div>
      </div>

      {/* Tabs de Categorías */}
      <div className="flex overflow-x-auto hide-scrollbar gap-3 pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`whitespace-nowrap px-6 py-3 rounded-2xl text-sm font-bold transition-all ${
              activeCategory === cat
                ? 'bg-slate-800 text-white shadow-md scale-100'
                : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 border border-slate-200 scale-95'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Lista de Productos */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 bg-slate-50/80 p-5 border-b border-slate-100 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider items-center">
          <div className="col-span-4 pl-2">Artículo / Unidad</div>
          <div className="col-span-2 text-center">Stock Inicial</div>
          <div className="col-span-4 text-center">Entrada (Cant. y Hora)</div>
          <div className="col-span-2 text-center text-teal-600">
            Stock Final
          </div>
        </div>

        <div className="divide-y divide-slate-50">
          {currentProducts.map((product) => (
            <div
              key={product.id}
              className="p-5 flex flex-col md:grid md:grid-cols-12 gap-5 items-center hover:bg-slate-50/50 transition-colors"
            >
              <div className="w-full md:col-span-4 flex items-center justify-between pr-2 md:pr-4">
                <span className="font-bold text-slate-800 text-sm md:text-base truncate pr-2">
                  {product.name}
                </span>
                <select
                  value={product.unit}
                  onChange={(e) =>
                    onUpdateProduct(product.id, 'unit', e.target.value)
                  }
                  className="w-20 shrink-0 text-center text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 px-1 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer transition-colors"
                >
                  {UOM_OPTIONS.map((uom) => (
                    <option key={uom} value={uom}>
                      {uom}
                    </option>
                  ))}
                </select>
              </div>

              {/* Inputs */}
              <div className="w-full md:col-span-8 grid grid-cols-3 gap-3 md:gap-5">
                <div>
                  <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase mb-1.5 pl-1">
                    Inicial
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={formData[product.id]?.initial || ''}
                    onChange={(e) =>
                      handleInputChange(product.id, 'initial', e.target.value)
                    }
                    className="w-full text-center bg-slate-50 border border-slate-200 rounded-xl py-2.5 focus:ring-2 focus:ring-teal-500 outline-none transition-all text-slate-700 placeholder:text-slate-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase mb-0 pl-1">
                    Entrada
                  </label>
                  <div className="flex bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-500 transition-shadow">
                    <input
                      type="number"
                      placeholder="Cant."
                      value={formData[product.id]?.entryQty || ''}
                      onChange={(e) =>
                        handleInputChange(
                          product.id,
                          'entryQty',
                          e.target.value
                        )
                      }
                      className="w-1/2 text-center bg-transparent py-2.5 outline-none border-r border-slate-200 text-slate-700 placeholder:text-slate-300"
                    />
                    <div className="w-1/2 flex items-center bg-white/50">
                      <Clock
                        size={12}
                        className="text-slate-400 ml-2 flex-shrink-0"
                      />
                      <input
                        type="time"
                        value={formData[product.id]?.entryTime || ''}
                        onChange={(e) =>
                          handleInputChange(
                            product.id,
                            'entryTime',
                            e.target.value
                          )
                        }
                        className="w-full bg-transparent py-2.5 px-1.5 text-xs outline-none text-slate-600"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block md:hidden text-[10px] font-bold text-teal-600 uppercase mb-1.5 pl-1">
                    Final
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={formData[product.id]?.final || ''}
                    onChange={(e) =>
                      handleInputChange(product.id, 'final', e.target.value)
                    }
                    className="w-full text-center font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-xl py-2.5 focus:ring-2 focus:ring-teal-500 outline-none transition-all placeholder:text-teal-300 shadow-inner"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 pb-12 flex justify-end sticky bottom-4 z-20">
        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className={`flex items-center gap-3 text-white font-bold py-4 px-10 rounded-2xl shadow-lg transition-all active:scale-95 ${
            isSaving
              ? 'bg-slate-400 cursor-not-allowed'
              : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/30 hover:shadow-xl'
          }`}
        >
          {isSaving ? (
            <Loader2 size={22} className="animate-spin" />
          ) : (
            <Save size={22} />
          )}
          {isSaving ? 'GUARDANDO...' : 'GUARDAR REPORTE'}
        </button>
      </div>
    </div>
  );
}

// --- VISTA 3: GERENCIA ---
function ManagerDashboard({
  products,
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
  records,
}) {
  const [tab, setTab] = useState('alerts');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null); // ID del producto a borrar

  const [newProduct, setNewProduct] = useState({
    name: '',
    category: CATEGORIES[0],
    unit: 'u',
    minStock: 0,
  });

  const alerts = useMemo(() => {
    const latestBoutique = [...records]
      .filter((r) => r.branch === 'BOUTIQUE')
      .pop();
    const latestMariscal = [...records]
      .filter((r) => r.branch === 'MARISCAL')
      .pop();

    let newAlerts = [];

    const checkStock = (record, branchName) => {
      if (!record) return;
      products.forEach((p) => {
        const itemData = record.data[p.id];
        if (itemData && itemData.final !== '') {
          const finalStock = parseFloat(itemData.final);
          if (finalStock <= p.minStock) {
            newAlerts.push({
              branch: branchName,
              product: p.name,
              unit: p.unit,
              current: finalStock,
              min: p.minStock,
              date: record.date,
            });
          }
        }
      });
    };

    checkStock(latestBoutique, 'BOUTIQUE');
    checkStock(latestMariscal, 'MARISCAL');

    return newAlerts;
  }, [records, products]);

  const handleAddNewProduct = () => {
    if (!newProduct.name.trim()) return;
    const id = 'prod-' + Date.now();
    onAddProduct({ ...newProduct, id });
    setNewProduct({
      name: '',
      category: CATEGORIES[0],
      unit: 'u',
      minStock: 0,
    }); // reset
  };

  const confirmDelete = (id) => {
    onDeleteProduct(id);
    setShowDeleteConfirm(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 flex flex-col md:flex-row gap-2">
        <button
          onClick={() => setTab('alerts')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
            tab === 'alerts'
              ? 'bg-red-50 text-red-600'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <AlertCircle size={18} /> Alertas
          {alerts.length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2.5 py-0.5 rounded-full shadow-sm">
              {alerts.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('settings')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
            tab === 'settings'
              ? 'bg-slate-800 text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <Settings size={18} /> Catálogo
        </button>
        <button
          onClick={() => setTab('history')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
            tab === 'history'
              ? 'bg-slate-800 text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <ListOrdered size={18} /> Historial
        </button>
      </div>

      {/* TAB: ALERTAS */}
      {tab === 'alerts' && (
        <div className="space-y-5">
          <h3 className="text-xl font-extrabold text-slate-800 pl-1">
            Se necesita pedir stock:
          </h3>
          {alerts.length === 0 ? (
            <div className="bg-teal-50 text-teal-800 p-10 rounded-3xl flex flex-col items-center justify-center text-center border border-teal-100/50">
              <CheckCircle2 size={56} className="mb-5 text-teal-500" />
              <h4 className="text-xl font-extrabold mb-2">¡Todo en orden!</h4>
              <p className="text-teal-700/80">
                No hay alertas de stock bajo en este momento.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {['BOUTIQUE', 'MARISCAL'].map((branchName) => {
                const branchAlerts = alerts.filter(
                  (a) => a.branch === branchName
                );
                if (branchAlerts.length === 0) return null;
                return (
                  <div
                    key={branchName}
                    className="bg-white rounded-3xl shadow-sm border border-red-100 overflow-hidden"
                  >
                    <div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center">
                      <span className="font-extrabold text-red-800 tracking-wide">
                        {branchName}
                      </span>
                      <span className="text-xs font-bold bg-white text-red-600 px-3 py-1 rounded-full shadow-sm">
                        {branchAlerts.length} items
                      </span>
                    </div>
                    <ul className="divide-y divide-slate-50">
                      {branchAlerts.map((alert, idx) => (
                        <li
                          key={idx}
                          className="p-4 flex justify-between items-center hover:bg-red-50/30 transition-colors"
                        >
                          <div>
                            <p className="font-bold text-slate-800">
                              {alert.product}
                            </p>
                            <p className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-wider">
                              Mínimo: {alert.min} {alert.unit}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="block text-2xl font-black text-red-600 leading-none">
                              {alert.current}{' '}
                              <span className="text-sm font-bold text-red-400/80">
                                {alert.unit}
                              </span>
                            </span>
                            <span className="text-[10px] font-bold text-red-300 uppercase">
                              Quedan
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: CONFIGURACIÓN (CATÁLOGO) */}
      {tab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
            <h3 className="font-extrabold text-slate-800 mb-5 flex items-center gap-2 text-lg">
              <PlusCircle size={20} className="text-teal-600" /> Añadir Nuevo
              Producto
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  value={newProduct.name}
                  placeholder="Ej: Papel Manteca"
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Categoría
                </label>
                <select
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Unidad
                </label>
                <select
                  value={newProduct.unit}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, unit: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
                >
                  {UOM_OPTIONS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <button
                  onClick={handleAddNewProduct}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 px-4 rounded-xl transition-colors shadow-sm"
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-5 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg">
                  Catálogo y Reglas
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Configura la unidad y el límite para las alertas rojas.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="p-4 font-bold">Categoría</th>
                    <th className="p-4 font-bold">Producto</th>
                    <th className="p-4 font-bold text-center">Unidad</th>
                    <th className="p-4 font-bold text-center">
                      Avisar si baja de:
                    </th>
                    <th className="p-4 font-bold text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/50 transition-colors group"
                    >
                      <td className="p-4 text-xs font-medium text-slate-400">
                        {p.category}
                      </td>
                      <td className="p-4 font-bold text-slate-700">{p.name}</td>
                      <td className="p-4 text-center">
                        <select
                          value={p.unit}
                          onChange={(e) =>
                            onUpdateProduct(p.id, 'unit', e.target.value)
                          }
                          className="border border-slate-200 rounded-lg px-3 py-1.5 text-center outline-none focus:border-teal-500 bg-white text-slate-600 font-medium"
                        >
                          {UOM_OPTIONS.map((uom) => (
                            <option key={uom} value={uom}>
                              {uom}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4 flex justify-center">
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2 overflow-hidden focus-within:border-teal-500 transition-colors">
                          <input
                            type="number"
                            value={p.minStock}
                            onChange={(e) =>
                              onUpdateProduct(
                                p.id,
                                'minStock',
                                parseInt(e.target.value) || 0
                              )
                            }
                            className="py-1.5 w-16 text-center font-bold outline-none bg-transparent text-slate-700"
                          />
                          <span className="text-xs font-bold text-slate-400 uppercase">
                            {p.unit}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        {showDeleteConfirm === p.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => confirmDelete(p.id)}
                              className="text-xs bg-red-500 text-white px-2 py-1 rounded"
                            >
                              Sí, borrar
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(null)}
                              className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setShowDeleteConfirm(p.id)}
                            className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-2 rounded-lg hover:bg-red-50"
                            title="Eliminar producto"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: HISTORIAL */}
      {tab === 'history' && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden p-6">
          <h3 className="font-extrabold text-slate-800 mb-6 text-lg">
            Reportes Recibidos
          </h3>
          {records.length === 0 ? (
            <p className="text-slate-400 text-center py-10 font-medium">
              Aún no se han enviado reportes a la nube.
            </p>
          ) : (
            <div className="space-y-4">
              {[...records].reverse().map((record) => (
                <div
                  key={record.id}
                  className="border border-slate-100 bg-slate-50/50 rounded-2xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center flex-wrap gap-3">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold tracking-wide ${
                        record.branch === 'BOUTIQUE'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-teal-100 text-teal-700'
                      }`}
                    >
                      {record.branch}
                    </span>
                    <span className="font-bold text-slate-700">
                      {record.date}
                    </span>
                    <span className="text-sm font-medium text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      Turno: {record.shift}
                    </span>
                  </div>

                  {/* NUEVO: Nombre del Encargado */}
                  <div className="flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-100">
                    <UserCircle2 size={16} className="text-teal-600" />
                    <span className="text-sm font-bold text-teal-800">
                      {record.responsible || 'Usuario Desconocido'}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {new Date(record.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
