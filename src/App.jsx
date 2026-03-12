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
  FileText,
  Printer
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, addDoc } from 'firebase/firestore';

// --- CONFIGURACIÓN FIREBASE ---
const misClavesFirebase = {
  apiKey: "AIzaSyDPw50vIFW8AGVftiE6wY5oMHc8tSjLw9Y",
  authDomain: "stockcerdoestirado.firebaseapp.com",
  projectId: "stockcerdoestirado",
  storageBucket: "stockcerdoestirado.firebasestorage.app",
  messagingSenderId: "634384762548",
  appId: "1:634384762548:web:03a0d3522e4eff93f739e1",
  measurementId: "G-MRFJ0LFKMB"
};

const firebaseConfig = typeof __firebase_config !== 'undefined' && __firebase_config 
  ? JSON.parse(__firebase_config) 
  : misClavesFirebase;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' && __app_id ? __app_id : 'cerdo-estirado-app';

// --- CATEGORÍAS DINÁMICAS Y UNIDADES ---
const CATEGORIES = [
  'Carnes', 
  'Panes', 
  'Condimentos', 
  'Verduras y Otros',
  'Bebidas', 
  'Gaseosas para Mariscal',
  'Artículos de Limpieza',
  'Bolsas para Pan', 
  'Recipientes de Aluminio', 
  'Vasos para Salsa', 
  'Bolsas para Delivery',
  'Insumos y Empaques'
];

const UOM_OPTIONS = ['kg', 'g', 'L', 'ml', 'u', 'maple', 'caja', 'cajas', 'barril', 'bolsa', 'paquete', 'rollo', 'porción', 'bidon', 'tira', 'pack'];

// --- CATÁLOGO CLASIFICADO SEGÚN EL MENSAJE ---
const INITIAL_PRODUCTS = [
  // CARNES
  { id: 'p2', name: 'Cerdo', category: 'Carnes', unit: 'kg', minStock: 5, visibility: 'ALL' },
  { id: 'p1', name: 'Carne', category: 'Carnes', unit: 'kg', minStock: 5, visibility: 'ALL' },
  { id: 'p3', name: 'Pechuga XL / Pollo XL', category: 'Carnes', unit: 'u', minStock: 10, visibility: 'ALL' },
  { id: 'p5', name: 'Pechuga Mini / Mini', category: 'Carnes', unit: 'u', minStock: 5, visibility: 'ALL' },
  { id: 'p4', name: 'Tiritas', category: 'Carnes', unit: 'porción', minStock: 5, visibility: 'ALL' },
  { id: 'p_muslito', name: 'Muslito', category: 'Carnes', unit: 'porción', minStock: 5, visibility: 'BOUTIQUE' },
  { id: 'p_costillita', name: 'Costillita de Cerdo', category: 'Carnes', unit: 'porción', minStock: 2, visibility: 'BOUTIQUE' },

  // PANES
  { id: 'p8', name: 'Pan XL', category: 'Panes', unit: 'u', minStock: 30, visibility: 'ALL' },
  { id: 'p7', name: 'Pan Mini', category: 'Panes', unit: 'u', minStock: 50, visibility: 'ALL' },

  // CONDIMENTOS (Y elementos de almacén)
  { id: 'p11', name: 'Mayo Picante / Picante', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'ALL' },
  { id: 'p10', name: 'Mayo Normal', category: 'Condimentos', unit: 'kg', minStock: 2, visibility: 'ALL' },
  { id: 'p12', name: 'Mayo Especial', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'ALL' },
  { id: 'p_salsa_inglesa', name: 'Salsa Inglesa', category: 'Condimentos', unit: 'L', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p14', name: 'Ketchup', category: 'Condimentos', unit: 'L', minStock: 2, visibility: 'ALL' },
  { id: 'p_mostaza', name: 'Mostaza', category: 'Condimentos', unit: 'kg', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p13', name: 'Salsa BBQ / Barbacoa', category: 'Condimentos', unit: 'L', minStock: 2, visibility: 'ALL' },
  { id: 'p_vinagre', name: 'Vinagre', category: 'Condimentos', unit: 'L', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p21', name: 'Aceite', category: 'Condimentos', unit: 'L', minStock: 10, visibility: 'ALL' },
  { id: 'p19', name: 'Sal Fina', category: 'Condimentos', unit: 'kg', minStock: 5, visibility: 'ALL' },
  { id: 'p_sal_entrefina', name: 'Sal Entrefina', category: 'Condimentos', unit: 'kg', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p_ajo_polvo', name: 'Ajo en Polvo', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'p_cebolla_polvo', name: 'Cebolla en Polvo', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'p_pimienta', name: 'Pimienta Negra', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'p_paprika', name: 'Paprika', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'p_azucar_blanca', name: 'Azúcar Blanca', category: 'Condimentos', unit: 'kg', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p_azucar_moreno', name: 'Azúcar Moreno', category: 'Condimentos', unit: 'kg', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p16', name: 'Harina', category: 'Condimentos', unit: 'kg', minStock: 5, visibility: 'ALL' },
  { id: 'p_glutamato', name: 'Glutamato', category: 'Condimentos', unit: 'g', minStock: 500, visibility: 'BOUTIQUE' },
  { id: 'p_polvo_hornear', name: 'Polvo de Hornear', category: 'Condimentos', unit: 'g', minStock: 500, visibility: 'BOUTIQUE' },
  { id: 'p18', name: 'Papa Palha', category: 'Condimentos', unit: 'porción', minStock: 2, visibility: 'ALL' },
  { id: 'p20', name: 'Papas Fritas', category: 'Condimentos', unit: 'porción', minStock: 10, visibility: 'ALL' },
  { id: 'p6', name: 'Papas Kids', category: 'Condimentos', unit: 'u', minStock: 10, visibility: 'ALL' },
  { id: 'p15', name: 'Cond/Papas', category: 'Condimentos', unit: 'kg', minStock: 1, visibility: 'ALL' },

  // ARTÍCULOS DE LIMPIEZA
  { id: 'l6', name: 'Lavandina', category: 'Artículos de Limpieza', unit: 'L', minStock: 2, visibility: 'ALL' },
  { id: 'l5', name: 'Desengrasante / Antigrasa', category: 'Artículos de Limpieza', unit: 'L', minStock: 2, visibility: 'ALL' },
  { id: 'l_desodorante', name: 'Desodorante Ambiente', category: 'Artículos de Limpieza', unit: 'L', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'l_trapo', name: 'Trapo de Piso', category: 'Artículos de Limpieza', unit: 'u', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'l1', name: 'Detergente', category: 'Artículos de Limpieza', unit: 'L', minStock: 2, visibility: 'ALL' },
  { id: 'l2', name: 'Esponja', category: 'Artículos de Limpieza', unit: 'u', minStock: 5, visibility: 'ALL' },
  { id: 'l_alambrillo', name: 'Alambrillo', category: 'Artículos de Limpieza', unit: 'u', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'l_virulana', name: 'Virulana', category: 'Artículos de Limpieza', unit: 'paquete', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'l_insecticida', name: 'Insecticida', category: 'Artículos de Limpieza', unit: 'u', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'l_bolsa_150', name: 'Bolsa p/ Basura 150L', category: 'Artículos de Limpieza', unit: 'u', minStock: 10, visibility: 'BOUTIQUE' },
  { id: 'l_bolsa_250', name: 'Bolsa p/ Basura 250L', category: 'Artículos de Limpieza', unit: 'u', minStock: 10, visibility: 'BOUTIQUE' },
  { id: 'l3', name: 'Bolsa p/Basura (Normal)', category: 'Artículos de Limpieza', unit: 'paquete', minStock: 5, visibility: 'ALL' },
  { id: 'l4', name: 'Alcohol', category: 'Artículos de Limpieza', unit: 'L', minStock: 2, visibility: 'ALL' },
  { id: 'l_alcogel', name: 'Alcogel', category: 'Artículos de Limpieza', unit: 'L', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'l_escoba', name: 'Escoba', category: 'Artículos de Limpieza', unit: 'u', minStock: 1, visibility: 'BOUTIQUE' },

  // BOLSAS PARA PAN (Solo Boutique)
  { id: 'i_bolsa_pan_3', name: 'Chico (3)', category: 'Bolsas para Pan', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_bolsa_pan_4', name: 'Mediano (4)', category: 'Bolsas para Pan', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_bolsa_pan_5', name: 'Mediano (5)', category: 'Bolsas para Pan', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_bolsa_pan_6', name: 'Grande (6)', category: 'Bolsas para Pan', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },

  // RECIPIENTES DE ALUMINIO (Solo Boutique)
  { id: 'i_alum_200', name: '200ml', category: 'Recipientes de Aluminio', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_alum_500', name: '500ml', category: 'Recipientes de Aluminio', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_alum_1150', name: '1150ml', category: 'Recipientes de Aluminio', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_alum_1500', name: '1500ml', category: 'Recipientes de Aluminio', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },

  // VASOS PARA SALSA (Solo Boutique)
  { id: 'i_vaso_salsa_50', name: '50 ml', category: 'Vasos para Salsa', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_vaso_salsa_100', name: '100 ml', category: 'Vasos para Salsa', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_vaso_salsa_140', name: '140 ml', category: 'Vasos para Salsa', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_vaso_salsa_200', name: '200 ml', category: 'Vasos para Salsa', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_vaso_salsa_250', name: '250 ml', category: 'Vasos para Salsa', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },

  // BOLSAS PARA DELIVERY Y EMPAQUES
  { id: 'i_delivery_chica', name: 'Bolsa Delivery Chica', category: 'Bolsas para Delivery', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_delivery_mediana', name: 'Bolsa Delivery Mediana', category: 'Bolsas para Delivery', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_delivery_grande', name: 'Bolsa Delivery Grande', category: 'Bolsas para Delivery', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i3', name: 'Bolsa Delivery (General)', category: 'Bolsas para Delivery', unit: 'u', minStock: 200, visibility: 'ALL' },
  { id: 'i_carga_presilladora', name: 'Carga p/ Presilladora', category: 'Bolsas para Delivery', unit: 'caja', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'i_bolsa_papapalha', name: 'Bolsas p/ Papa Palha', category: 'Bolsas para Delivery', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },

  // VERDURAS Y OTROS
  { id: 'p9', name: 'Repollo Blanco', category: 'Verduras y Otros', unit: 'kg', minStock: 2, visibility: 'ALL' },
  { id: 'p_repollo_morado', name: 'Repollo Morado', category: 'Verduras y Otros', unit: 'kg', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p_zanahoria', name: 'Zanahoria', category: 'Verduras y Otros', unit: 'kg', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'p_limon', name: 'Limón', category: 'Verduras y Otros', unit: 'u', minStock: 10, visibility: 'BOUTIQUE' },
  { id: 'p_leche', name: 'Leche', category: 'Verduras y Otros', unit: 'L', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'p_manteca', name: 'Manteca', category: 'Verduras y Otros', unit: 'g', minStock: 500, visibility: 'BOUTIQUE' },
  { id: 'p17', name: 'Huevo', category: 'Verduras y Otros', unit: 'u', minStock: 30, visibility: 'ALL' },

  // INSUMOS Y EMPAQUES (Restantes)
  { id: 'i_caja_papas', name: 'Cajas p/ Papas', category: 'Insumos y Empaques', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_caja_tiritas', name: 'Cajas p/ Tiritas', category: 'Insumos y Empaques', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i_bandeja_carton', name: 'Bandejas de Cartón', category: 'Insumos y Empaques', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'i1', name: 'Bandejas 500g', category: 'Insumos y Empaques', unit: 'u', minStock: 100, visibility: 'ALL' },
  { id: 'i_papel_absorbente', name: 'Papel Absorbente', category: 'Insumos y Empaques', unit: 'rollo', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'i_servilleta_chica', name: 'Servilletas Chicas', category: 'Insumos y Empaques', unit: 'paquete', minStock: 5, visibility: 'BOUTIQUE' },
  { id: 'i5', name: 'Servilletas Grandes', category: 'Insumos y Empaques', unit: 'paquete', minStock: 10, visibility: 'ALL' },
  { id: 'i4', name: 'Papel Aluminio', category: 'Insumos y Empaques', unit: 'rollo', minStock: 2, visibility: 'ALL' },
  { id: 'i_bolsa_envasado', name: 'Bolsa p/ Envasado', category: 'Insumos y Empaques', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' },
  { id: 'i_cinta', name: 'Cinta Adhesiva', category: 'Insumos y Empaques', unit: 'u', minStock: 2, visibility: 'BOUTIQUE' },

  // BEBIDAS (Generales de Sucursal)
  { id: 'b1', name: 'Coca Normal', category: 'Bebidas', unit: 'u', minStock: 24, visibility: 'ALL' },
  { id: 'b2', name: 'Coca Zero', category: 'Bebidas', unit: 'u', minStock: 24, visibility: 'ALL' },
  { id: 'b3', name: 'Sprite Normal', category: 'Bebidas', unit: 'u', minStock: 12, visibility: 'ALL' },
  { id: 'b4', name: 'Fanta Piña', category: 'Bebidas', unit: 'u', minStock: 12, visibility: 'ALL' },
  { id: 'b5', name: 'Agua con Gas', category: 'Bebidas', unit: 'u', minStock: 20, visibility: 'ALL' },
  { id: 'b6', name: 'Agua sin Gas', category: 'Bebidas', unit: 'u', minStock: 20, visibility: 'ALL' },
  { id: 'b7', name: 'Michelob Lata', category: 'Bebidas', unit: 'u', minStock: 48, visibility: 'ALL' },
  { id: 'b8', name: 'Corona Normal', category: 'Bebidas', unit: 'u', minStock: 24, visibility: 'ALL' },
  { id: 'b9', name: 'Barril Skol', category: 'Bebidas', unit: 'barril', minStock: 2, visibility: 'ALL' },
  { id: 'b10', name: 'Hielo', category: 'Bebidas', unit: 'bolsa', minStock: 5, visibility: 'ALL' },

  // GASEOSAS Y ENVÍOS PARA MARISCAL (Sección exclusiva de Boutique)
  { id: 'gm_coca', name: 'Coca Normal (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'gm_coca_zero', name: 'Coca Zero (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'gm_fanta_naranja', name: 'Fanta Naranja (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'gm_fanta_guarana', name: 'Fanta Guaraná (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'gm_fanta_pina', name: 'Fanta Piña (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'gm_sprite', name: 'Sprite (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'gm_sprite_zero', name: 'Sprite Zero (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 1, visibility: 'BOUTIQUE' },
  { id: 'gm_agua_gas', name: 'Agua c/ Gas (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'gm_agua_singas', name: 'Agua s/ Gas (Pack)', category: 'Gaseosas para Mariscal', unit: 'pack', minStock: 4, visibility: 'BOUTIQUE' },
  { id: 'gm_vaso_500_pilsen', name: 'Vasos 500ml Pilsen', category: 'Gaseosas para Mariscal', unit: 'tira', minStock: 2, visibility: 'BOUTIQUE' },
  { id: 'gm_vaso_500', name: 'Vasos 500ml', category: 'Gaseosas para Mariscal', unit: 'tira', minStock: 10, visibility: 'BOUTIQUE' },
  { id: 'gm_vaso_300', name: 'Vasos 300ml', category: 'Gaseosas para Mariscal', unit: 'tira', minStock: 10, visibility: 'BOUTIQUE' },
  { id: 'gm_guante', name: 'Guantes', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 20, visibility: 'BOUTIQUE' },
  { id: 'gm_bobina_imp', name: 'Bobina p/ Impresora', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 5, visibility: 'BOUTIQUE' },
  { id: 'gm_bobina_pos', name: 'Bobina p/ POS', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 5, visibility: 'BOUTIQUE' },
  { id: 'gm_cofias', name: 'Cofias', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'gm_cucharitas', name: 'Cucharitas p/ Salsa', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 200, visibility: 'BOUTIQUE' },
  { id: 'gm_tenedor', name: 'Tenedor Plástico', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'gm_cuchillo', name: 'Cuchillo Plástico', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 50, visibility: 'BOUTIQUE' },
  { id: 'gm_bolsita_hielo', name: 'Bolsita p/ Hielo', category: 'Gaseosas para Mariscal', unit: 'u', minStock: 100, visibility: 'BOUTIQUE' }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [view, setView] = useState('landing'); 
  const [branch, setBranch] = useState(null); 
  
  const [products, setProducts] = useState([]);
  const [inventoryRecords, setInventoryRecords] = useState([]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Error de autenticación:", error);
      }
    };
    initAuth();
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const recordsRef = collection(db, 'artifacts', appId, 'public', 'data', 'records');

    const unsubProducts = onSnapshot(productsRef, (snapshot) => {
      if (snapshot.empty && products.length === 0) {
        INITIAL_PRODUCTS.forEach(p => setDoc(doc(productsRef, p.id), p));
      } else {
        const loadedProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // AUTO-MIGRACIÓN DE PRODUCTOS NUEVOS Y CATEGORÍAS
        const loadedIds = new Set(loadedProducts.map(p => p.id));
        const missingProducts = INITIAL_PRODUCTS.filter(p => !loadedIds.has(p.id));
        
        if (missingProducts.length > 0) {
          missingProducts.forEach(p => setDoc(doc(productsRef, p.id), p));
        }
        
        // Forzar actualización de categorías si cambiaron en el código maestro
        const productsToUpdate = loadedProducts.filter(lp => {
          const defaultP = INITIAL_PRODUCTS.find(ip => ip.id === lp.id);
          return defaultP && (defaultP.category !== lp.category || defaultP.visibility !== lp.visibility);
        });

        if (productsToUpdate.length > 0) {
          productsToUpdate.forEach(lp => {
            const defaultP = INITIAL_PRODUCTS.find(ip => ip.id === lp.id);
            updateDoc(doc(productsRef, lp.id), { category: defaultP.category, visibility: defaultP.visibility });
          });
        }

        if (missingProducts.length === 0 && productsToUpdate.length === 0) {
          loadedProducts.sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category));
          setProducts(loadedProducts);
        }
      }
    }, (error) => console.error("Error cargando productos:", error));

    const unsubRecords = onSnapshot(recordsRef, (snapshot) => {
      const loadedRecords = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      loadedRecords.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      setInventoryRecords(loadedRecords);
      setLoading(false); 
    }, (error) => console.error("Error cargando reportes:", error));

    return () => {
      unsubProducts();
      unsubRecords();
    };
  }, [user]);

  const updateProductSetting = async (id, field, value) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', id), { [field]: value });
  };

  const addProduct = async (newProduct) => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', newProduct.id), newProduct);
  };

  const deleteProduct = async (id) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', id));
  };

  const saveRecord = async (record) => {
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'records'), record);
  };

  const goToLanding = () => { setView('landing'); setBranch(null); };
  const goToBranch = (selectedBranch) => { setBranch(selectedBranch); setView('branch'); };
  const goToManager = () => setView('manager');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-teal-600 print:hidden">
        <Loader2 className="animate-spin mb-4" size={48} />
        <h2 className="text-xl font-bold text-slate-700">Conectando a la nube...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-teal-200">
      <header className="bg-teal-600 text-white p-4 shadow-md flex items-center justify-between sticky top-0 z-10 print:hidden">
        <div className="flex items-center gap-3">
          {view !== 'landing' && (
            <button onClick={goToLanding} className="hover:bg-teal-700 p-1.5 rounded-lg transition-colors">
              <ChevronLeft size={22} />
            </button>
          )}
          <Store size={24} className="text-teal-100" />
          <h1 className="text-xl font-bold tracking-wide">
          CERDO ESTIRADO <span className="font-light text-teal-200 opacity-80">| STOCK</span>
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1.5 bg-teal-800/40 px-3 py-1.5 rounded-full text-[11px] font-bold text-teal-50 border border-teal-500/30 tracking-wider uppercase shadow-inner">
          <Cloud size={14} className="text-teal-300" /> Sincronizado
        </div>
        {branch && <span className="font-bold bg-teal-800/50 backdrop-blur-sm border border-teal-500/30 px-4 py-1.5 rounded-full text-sm shadow-inner">{branch}</span>}
      </div>
    </header>

    <main className="max-w-4xl mx-auto p-4 md:p-6 print:p-0 print:m-0 print:max-w-none">
        {view === 'landing' && <Landing onSelectBranch={goToBranch} onSelectManager={goToManager} />}
        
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
    <div className="flex flex-col items-center justify-center mt-8 md:mt-12 space-y-10 animate-in slide-in-from-bottom-4 duration-500 print:hidden">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">Bienvenido al Sistema</h2>
        <p className="text-slate-500 text-lg">Selecciona tu área para comenzar</p>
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
          <span className="text-sm text-slate-500 mt-2 font-medium">Cargar inventario</span>
        </button>

        <button 
          onClick={() => onSelectBranch('MARISCAL')}
          className="flex flex-col items-center p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all border border-slate-100 group"
        >
          <div className="bg-teal-50 p-5 rounded-2xl mb-5 group-hover:bg-teal-600 transition-colors duration-300">
            <Store size={42} className="text-teal-600 group-hover:text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-800">MARISCAL</span>
          <span className="text-sm text-slate-500 mt-2 font-medium">Cargar inventario</span>
        </button>
      </div>

      <div className="w-full max-w-2xl pt-6">
        <button 
          onClick={onSelectManager}
          className="w-full flex items-center justify-center p-6 bg-slate-800 text-white rounded-3xl shadow-md hover:bg-slate-900 hover:shadow-xl transition-all group"
        >
          <div className="bg-slate-700/50 p-3 rounded-xl mr-4 group-hover:bg-teal-500/20 transition-colors">
            <TrendingDown size={28} className="text-teal-400 group-hover:text-teal-300" />
          </div>
          <div className="text-left">
            <span className="block text-xl font-bold">Panel de Gerencia</span>
            <span className="block text-sm text-slate-400 mt-1">Supervisar alertas y configurar catálogo</span>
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
  const [responsible, setResponsible] = useState(''); 
  
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // TABS INTELIGENTES: Solo muestra las categorías que tienen productos para esta sucursal específica
  const availableCategories = useMemo(() => {
    return CATEGORIES.filter(cat => 
      products.some(p => p.category === cat && (!p.visibility || p.visibility === 'ALL' || p.visibility === branch))
    );
  }, [products, branch]);

  const [activeCategory, setActiveCategory] = useState(availableCategories[0] || CATEGORIES[0]);

  useEffect(() => {
    if (availableCategories.length > 0 && !availableCategories.includes(activeCategory)) {
      setActiveCategory(availableCategories[0]);
    }
  }, [availableCategories, activeCategory]);

  const currentProducts = products.filter(p => 
    p.category === activeCategory && 
    (!p.visibility || p.visibility === 'ALL' || p.visibility === branch)
  );

  useEffect(() => {
    const branchRecords = records.filter(r => r.branch === branch);
    const lastRecord = branchRecords.length > 0 ? branchRecords[branchRecords.length - 1] : null;

    setFormData(prevData => {
      const newData = { ...prevData };
      let hasChanges = false;
      
      products.forEach(p => {
        if (!newData[p.id]) {
          const carryoverStock = lastRecord && lastRecord.data[p.id] ? lastRecord.data[p.id].final : '';
          newData[p.id] = { initial: carryoverStock, entryQty: '', entryTime: '', final: '' };
          hasChanges = true;
        }
      });
      
      return hasChanges ? newData : prevData;
    });
  }, [branch, products, records]);

  const handleInputChange = (productId, field, value) => {
    setFormData(prev => ({ ...prev, [productId]: { ...prev[productId], [field]: value } }));
  };

  const handleSubmit = async () => {
    if (!responsible.trim()) {
      setErrorMsg('Por favor, ingresa el nombre del encargado/a antes de guardar.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrorMsg('');
    setIsSaving(true);
    
    // Solo guardamos los datos de los productos visibles para esta sucursal
    const filteredFormData = {};
    products.forEach(p => {
      if (!p.visibility || p.visibility === 'ALL' || p.visibility === branch) {
        filteredFormData[p.id] = formData[p.id];
      }
    });

    const record = {
      branch,
      date,
      shift,
      responsible: responsible.trim(),
      timestamp: new Date().toISOString(),
      data: filteredFormData
    };
    
    await onSave(record);
    setIsSaving(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative print:hidden">
      
      {errorMsg && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 flex items-center gap-3 shadow-sm animate-in slide-in-from-top-2">
          <AlertCircle size={20} className="shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Controles Superiores */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col">
          <label className="flex items-center h-5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Fecha</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="h-11 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 text-slate-700 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        <div className="flex flex-col">
          <label className="flex items-center h-5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Turno</label>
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
        {availableCategories.map(cat => (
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
          <div className="col-span-2 text-center text-teal-600">Stock Final</div>
        </div>

        <div className="divide-y divide-slate-50">
          {currentProducts.map(product => (
            <div key={product.id} className="p-5 flex flex-col md:grid md:grid-cols-12 gap-5 items-center hover:bg-slate-50/50 transition-colors">
              
              <div className="w-full md:col-span-4 flex items-center justify-between pr-2 md:pr-4">
                <span className="font-bold text-slate-800 text-sm md:text-base truncate pr-2" title={product.name}>{product.name}</span>
                <select 
                  value={product.unit}
                  onChange={(e) => onUpdateProduct(product.id, 'unit', e.target.value)}
                  className="w-24 shrink-0 text-center text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 px-1 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer transition-colors"
                >
                  {UOM_OPTIONS.map(uom => (
                    <option key={uom} value={uom}>{uom}</option>
                  ))}
                </select>
              </div>

              {/* Inputs */}
              <div className="w-full md:col-span-8 grid grid-cols-3 gap-3 md:gap-5">
                <div>
                  <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase mb-1.5 pl-1">Inicial</label>
                  <input 
                    type="number" 
                    placeholder="0"
                    value={formData[product.id]?.initial || ''}
                    onChange={(e) => handleInputChange(product.id, 'initial', e.target.value)}
                    className="w-full text-center bg-slate-50 border border-slate-200 rounded-xl py-2.5 focus:ring-2 focus:ring-teal-500 outline-none transition-all text-slate-700 placeholder:text-slate-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase mb-0 pl-1">Entrada</label>
                  <div className="flex bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-500 transition-shadow">
                    <input 
                      type="number" 
                      placeholder="Cant."
                      value={formData[product.id]?.entryQty || ''}
                      onChange={(e) => handleInputChange(product.id, 'entryQty', e.target.value)}
                      className="w-1/2 text-center bg-transparent py-2.5 outline-none border-r border-slate-200 text-slate-700 placeholder:text-slate-300"
                    />
                    <div className="w-1/2 flex items-center bg-white/50">
                      <Clock size={12} className="text-slate-400 ml-2 flex-shrink-0" />
                      <input 
                        type="time" 
                        value={formData[product.id]?.entryTime || ''}
                        onChange={(e) => handleInputChange(product.id, 'entryTime', e.target.value)}
                        className="w-full bg-transparent py-2.5 px-1.5 text-xs outline-none text-slate-600"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block md:hidden text-[10px] font-bold text-teal-600 uppercase mb-1.5 pl-1">Final</label>
                  <input 
                    type="number" 
                    placeholder="0"
                    value={formData[product.id]?.final || ''}
                    onChange={(e) => handleInputChange(product.id, 'final', e.target.value)}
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
            isSaving ? 'bg-slate-400 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/30 hover:shadow-xl'
          }`}
        >
          {isSaving ? <Loader2 size={22} className="animate-spin" /> : <Save size={22} />}
          {isSaving ? 'GUARDANDO...' : 'GUARDAR REPORTE'}
        </button>
      </div>
    </div>
  );
}

// --- VISTA 3: GERENCIA ---
function ManagerDashboard({ products, onUpdateProduct, onAddProduct, onDeleteProduct, records }) {
  const [tab, setTab] = useState('status'); 
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null); 
  
  const [newProduct, setNewProduct] = useState({
    name: '', category: CATEGORIES[0], unit: 'u', minStock: 0, visibility: 'ALL'
  });

  const latestBoutique = useMemo(() => [...records].filter(r => r.branch === 'BOUTIQUE').pop(), [records]);
  const latestMariscal = useMemo(() => [...records].filter(r => r.branch === 'MARISCAL').pop(), [records]);

  const alerts = useMemo(() => {
    let newAlerts = [];
    const checkStock = (record, branchName) => {
      if (!record) return;
      products.forEach(p => {
        if (!p.visibility || p.visibility === 'ALL' || p.visibility === branchName) {
          const itemData = record.data[p.id];
          if (itemData && itemData.final !== '') {
            const finalStock = parseFloat(itemData.final);
            if (finalStock <= p.minStock) {
              newAlerts.push({
                branch: branchName, product: p.name, unit: p.unit, current: finalStock, min: p.minStock, date: record.date
              });
            }
          }
        }
      });
    };
    checkStock(latestBoutique, 'BOUTIQUE');
    checkStock(latestMariscal, 'MARISCAL');
    return newAlerts;
  }, [latestBoutique, latestMariscal, products]);

  const handleAddNewProduct = () => {
    if (!newProduct.name.trim()) return;
    const id = 'prod-' + Date.now();
    onAddProduct({ ...newProduct, id });
    setNewProduct({ name: '', category: CATEGORIES[0], unit: 'u', minStock: 0, visibility: 'ALL' }); 
  };

  const confirmDelete = (id) => {
    onDeleteProduct(id);
    setShowDeleteConfirm(null);
  }

  // --- FUNCIÓN PARA GENERAR EL REPORTE IMPRIMIBLE COMPACTO ---
  const renderPrintableBranchReport = (branchName, latestRecord) => {
    if (!latestRecord) return <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl mb-8">Aún no hay datos para {branchName}</div>;

    const branchProducts = products.filter(p => !p.visibility || p.visibility === 'ALL' || p.visibility === branchName);
    
    const grouped = {};
    CATEGORIES.forEach(cat => {
      const prodsInCat = branchProducts.filter(p => p.category === cat);
      if (prodsInCat.length > 0) grouped[cat] = prodsInCat;
    });

    return (
      <div className="mb-12 print:mb-6 print:break-inside-avoid">
        {/* Cabecera de la sucursal (Compacta en impresión) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b-2 print:border-b border-slate-800 pb-3 print:pb-1.5 mb-6 print:mb-3">
           <h3 className="text-2xl print:text-lg font-black text-slate-800 uppercase tracking-widest leading-none">{branchName}</h3>
           <div className="text-sm print:text-[10px] font-bold text-slate-500 mt-2 md:mt-0 leading-none">
             Fecha: {latestRecord.date} | Turno: {latestRecord.shift} | Resp: <span className="text-teal-700">{latestRecord.responsible}</span>
           </div>
        </div>

        {/* CSS Columns para acomodar las tablas automáticamente como un periódico en impresión */}
        <div className="columns-1 md:columns-2 print:columns-3 gap-x-4 gap-y-4">
          {Object.keys(grouped).map(cat => (
            <div key={cat} className="break-inside-avoid mb-4 print:mb-2 bg-white rounded-xl print:rounded-none shadow-sm print:shadow-none border border-slate-200 print:border-slate-300 overflow-hidden">
              <h4 className="text-sm print:text-[10px] font-bold text-white bg-slate-800 px-4 py-2 print:px-2 print:py-1 uppercase tracking-widest">{cat}</h4>
              <table className="w-full text-left text-sm print:text-[10px]">
                <thead className="bg-slate-100 text-slate-500 text-[10px] print:text-[8px] uppercase">
                  <tr>
                    <th className="px-4 py-2 print:px-2 print:py-1 font-bold">Producto</th>
                    <th className="px-4 py-2 print:px-2 print:py-1 font-bold text-right">Actual</th>
                    <th className="px-4 py-2 print:px-2 print:py-1 font-bold text-center">Est.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-slate-200">
                  {grouped[cat].map(p => {
                    const currentStockStr = latestRecord.data[p.id] ? latestRecord.data[p.id].final : '';
                    const numStock = parseFloat(currentStockStr);
                    
                    // LÓGICA DE LOS 3 COLORES (SEMÁFORO)
                    let statusClassScreen = 'bg-slate-100 text-slate-500';
                    let statusDotColor = 'bg-slate-300';
                    let statusText = 'S/D';

                    if (!isNaN(numStock)) {
                      if (numStock <= p.minStock) {
                        statusClassScreen = 'bg-red-100 text-red-800 font-bold border border-red-200';
                        statusDotColor = 'bg-red-500';
                        statusText = 'Pedir';
                      } else if (numStock <= (p.minStock * 1.5)) {
                        statusClassScreen = 'bg-amber-100 text-amber-800 font-bold border border-amber-200';
                        statusDotColor = 'bg-amber-400';
                        statusText = 'Bajo';
                      } else {
                        statusClassScreen = 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-200';
                        statusDotColor = 'bg-emerald-500';
                        statusText = 'Ok';
                      }
                    }

                    return (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-2 print:px-2 print:py-0.5 font-semibold print:font-normal text-slate-700 leading-tight print:leading-none truncate max-w-[140px]" title={p.name}>
                          {p.name}
                        </td>
                        <td className="px-4 py-2 print:px-2 print:py-0.5 text-right font-black print:font-bold text-slate-800 whitespace-nowrap">
                          {currentStockStr !== '' ? currentStockStr : '-'} <span className="text-xs print:text-[8px] font-normal text-slate-400 ml-0.5">{p.unit}</span>
                        </td>
                        <td className="px-4 py-2 print:px-2 print:py-0.5 text-center">
                          {/* Vista Pantalla (Burbuja grande) */}
                          <span className={`print:hidden inline-block px-2.5 py-1 rounded text-[10px] uppercase tracking-wider ${statusClassScreen}`}>
                            {statusText}
                          </span>
                          
                          {/* Vista Impresión (Minimalista: Punto + Texto) */}
                          <span className="hidden print:inline-flex items-center justify-center gap-1 text-[8px] font-bold uppercase text-slate-700">
                             <div className={`w-1.5 h-1.5 rounded-full ${statusDotColor} border border-slate-300`}></div>
                             {statusText}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 print:space-y-0">
      
      {/* Tabs - Ocultos al imprimir */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 flex flex-wrap md:flex-nowrap gap-2 print:hidden">
        <button onClick={() => setTab('status')} className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${tab === 'status' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
          <FileText size={18} /> Reporte Completo
        </button>
        <button onClick={() => setTab('alerts')} className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${tab === 'alerts' ? 'bg-red-50 text-red-600' : 'text-slate-500 hover:bg-slate-50'}`}>
          <AlertCircle size={18} /> Alertas Críticas
          {alerts.length > 0 && <span className="bg-red-500 text-white text-xs px-2.5 py-0.5 rounded-full shadow-sm">{alerts.length}</span>}
        </button>
        <button onClick={() => setTab('settings')} className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${tab === 'settings' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
          <Settings size={18} /> Catálogo
        </button>
        <button onClick={() => setTab('history')} className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${tab === 'history' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
          <ListOrdered size={18} /> Historial
        </button>
      </div>

      {/* TAB: REPORTE COMPLETO (PDF) */}
      {tab === 'status' && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 print:p-0 print:border-none print:shadow-none print:bg-transparent">
           
           {/* Botonera de impresión */}
           <div className="flex flex-col md:flex-row justify-between items-center mb-8 pb-6 border-b border-slate-100 print:hidden">
             <div>
               <h3 className="text-2xl font-extrabold text-slate-800">Estado Actual del Stock</h3>
               <p className="text-slate-500 mt-1">Resumen del último reporte recibido por cada sucursal.</p>
             </div>
             <button 
                onClick={() => window.print()}
                className="mt-4 md:mt-0 flex items-center gap-3 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0"
             >
                <Printer size={20} /> Guardar PDF / Imprimir
             </button>
           </div>

           {/* Leyenda de Colores */}
           <div className="flex flex-wrap gap-4 mb-8 p-4 bg-slate-50 rounded-xl print:hidden">
              <span className="text-sm font-bold text-slate-500 mr-2">CÓDIGO DE COLORES:</span>
              <span className="flex items-center gap-2 text-xs font-bold text-red-800 bg-red-100 px-3 py-1 rounded"><div className="w-2 h-2 rounded-full bg-red-500"></div> PEDIR YA (Crítico)</span>
              <span className="flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded"><div className="w-2 h-2 rounded-full bg-amber-500"></div> STOCK BAJO (Atención)</span>
              <span className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> ÓPTIMO (Saludable)</span>
           </div>

           {/* Título solo visible en impresión (Compacto) */}
           <div className="hidden print:block text-center mb-6 border-b-2 border-slate-800 pb-2">
             <h1 className="text-xl font-black text-slate-800 tracking-wide">REPORTE DE STOCK - CERDO ESTIRADO</h1>
             <p className="text-[10px] text-slate-500 font-bold mt-1">Fecha de descarga: {new Date().toLocaleDateString()} | Hora: {new Date().toLocaleTimeString()}</p>
           </div>

           {/* Reportes Renderizados */}
           {renderPrintableBranchReport('BOUTIQUE', latestBoutique)}
           {renderPrintableBranchReport('MARISCAL', latestMariscal)}

        </div>
      )}

      {/* TAB: ALERTAS */}
      {tab === 'alerts' && (
        <div className="space-y-5 print:hidden">
          <h3 className="text-xl font-extrabold text-slate-800 pl-1">Se necesita pedir stock:</h3>
          {alerts.length === 0 ? (
            <div className="bg-teal-50 text-teal-800 p-10 rounded-3xl flex flex-col items-center justify-center text-center border border-teal-100/50">
              <CheckCircle2 size={56} className="mb-5 text-teal-500" />
              <h4 className="text-xl font-extrabold mb-2">¡Todo en orden!</h4>
              <p className="text-teal-700/80">No hay alertas de stock crítico en este momento.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {['BOUTIQUE', 'MARISCAL'].map(branchName => {
                const branchAlerts = alerts.filter(a => a.branch === branchName);
                if (branchAlerts.length === 0) return null;
                return (
                  <div key={branchName} className="bg-white rounded-3xl shadow-sm border border-red-100 overflow-hidden">
                    <div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center">
                      <span className="font-extrabold text-red-800 tracking-wide">{branchName}</span>
                      <span className="text-xs font-bold bg-white text-red-600 px-3 py-1 rounded-full shadow-sm">{branchAlerts.length} items</span>
                    </div>
                    <ul className="divide-y divide-slate-50">
                      {branchAlerts.map((alert, idx) => (
                        <li key={idx} className="p-4 flex justify-between items-center hover:bg-red-50/30 transition-colors">
                          <div>
                            <p className="font-bold text-slate-800">{alert.product}</p>
                            <p className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-wider">Mínimo: {alert.min} {alert.unit}</p>
                          </div>
                          <div className="text-right">
                            <span className="block text-2xl font-black text-red-600 leading-none">
                              {alert.current} <span className="text-sm font-bold text-red-400/80">{alert.unit}</span>
                            </span>
                            <span className="text-[10px] font-bold text-red-300 uppercase">Quedan</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: CONFIGURACIÓN (CATÁLOGO) */}
      {tab === 'settings' && (
        <div className="space-y-6 print:hidden">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
            <h3 className="font-extrabold text-slate-800 mb-5 flex items-center gap-2 text-lg">
              <PlusCircle size={20} className="text-teal-600"/> Añadir Nuevo Producto
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nombre</label>
                <input 
                  type="text" 
                  value={newProduct.name}
                  placeholder="Ej: Papel Manteca"
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-500 text-slate-700" 
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Categoría</label>
                <select 
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Unidad</label>
                <select 
                  value={newProduct.unit}
                  onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
                >
                  {UOM_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sucursal</label>
                <select 
                  value={newProduct.visibility}
                  onChange={(e) => setNewProduct({...newProduct, visibility: e.target.value})}
                  className="w-full bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 text-indigo-800 font-bold"
                >
                  <option value="ALL">Ambas Sucursales</option>
                  <option value="BOUTIQUE">Solo BOUTIQUE</option>
                  <option value="MARISCAL">Solo MARISCAL</option>
                </select>
              </div>
              <div className="md:col-span-2">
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
                <h3 className="font-extrabold text-slate-800 text-lg">Catálogo y Reglas</h3>
                <p className="text-sm text-slate-500 mt-1">Configura unidades, alertas y en qué sucursal aparece cada producto.</p>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="p-4 font-bold">Categoría</th>
                    <th className="p-4 font-bold">Producto</th>
                    <th className="p-4 font-bold text-center">Sucursal</th>
                    <th className="p-4 font-bold text-center">Unidad</th>
                    <th className="p-4 font-bold text-center">Avisar si baja de:</th>
                    <th className="p-4 font-bold text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="p-4 text-xs font-medium text-slate-400">{p.category}</td>
                      <td className="p-4 font-bold text-slate-700">{p.name}</td>
                      <td className="p-4 text-center">
                        <select 
                          value={p.visibility || 'ALL'}
                          onChange={(e) => onUpdateProduct(p.id, 'visibility', e.target.value)}
                          className={`border rounded-lg px-2 py-1.5 text-xs font-bold outline-none focus:border-indigo-500 transition-colors ${
                            p.visibility === 'BOUTIQUE' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 
                            p.visibility === 'MARISCAL' ? 'bg-orange-50 text-orange-700 border-orange-200' : 
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          <option value="ALL">Ambas</option>
                          <option value="BOUTIQUE">Boutique</option>
                          <option value="MARISCAL">Mariscal</option>
                        </select>
                      </td>
                      <td className="p-4 text-center">
                        <select 
                          value={p.unit}
                          onChange={(e) => onUpdateProduct(p.id, 'unit', e.target.value)}
                          className="border border-slate-200 rounded-lg px-3 py-1.5 text-center outline-none focus:border-teal-500 bg-white text-slate-600 font-medium"
                        >
                          {UOM_OPTIONS.map(uom => (
                            <option key={uom} value={uom}>{uom}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4 flex justify-center">
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2 overflow-hidden focus-within:border-teal-500 transition-colors">
                          <input 
                            type="number" 
                            value={p.minStock} 
                            onChange={(e) => onUpdateProduct(p.id, 'minStock', parseInt(e.target.value) || 0)}
                            className="py-1.5 w-16 text-center font-bold outline-none bg-transparent text-slate-700"
                          />
                          <span className="text-xs font-bold text-slate-400 uppercase">{p.unit}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        {showDeleteConfirm === p.id ? (
                          <div className="flex items-center justify-end gap-2">
                             <button onClick={() => confirmDelete(p.id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded">Sí, borrar</button>
                             <button onClick={() => setShowDeleteConfirm(null)} className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded">No</button>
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
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden p-6 print:hidden">
           <h3 className="font-extrabold text-slate-800 mb-6 text-lg">Reportes Recibidos</h3>
           {records.length === 0 ? (
             <p className="text-slate-400 text-center py-10 font-medium">Aún no se han enviado reportes a la nube.</p>
           ) : (
             <div className="space-y-4">
               {[...records].reverse().map(record => (
                 <div key={record.id} className="border border-slate-100 bg-slate-50/50 rounded-2xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:bg-slate-50 transition-colors">
                   
                   <div className="flex items-center flex-wrap gap-3">
                     <span className={`px-3 py-1 rounded-lg text-xs font-bold tracking-wide ${record.branch === 'BOUTIQUE' ? 'bg-indigo-100 text-indigo-700' : 'bg-teal-100 text-teal-700'}`}>
                       {record.branch}
                     </span>
                     <span className="font-bold text-slate-700">{record.date}</span>
                     <span className="text-sm font-medium text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                       Turno: {record.shift}
                     </span>
                   </div>

                   <div className="flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-100">
                     <UserCircle2 size={16} className="text-teal-600" />
                     <span className="text-sm font-bold text-teal-800">
                       {record.responsible || 'Usuario Desconocido'}
                     </span>
                   </div>

                   <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                     {new Date(record.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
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