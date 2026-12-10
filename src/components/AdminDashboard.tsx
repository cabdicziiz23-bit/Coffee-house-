import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BarChart3,
  BookOpen,
  Coffee,
  Edit3,
  Lock,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { SAMPLE_PRODUCTS, STUDIO_IMAGES } from '../data/sampleProducts';
import {
  db,
  handleFirestoreError,
  OperationType,
  uploadProductImage,
} from '../firebase';
import { Translations } from '../i18n/translations';
import {
  Language,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  UserProfile,
} from '../types';
import {
  clampNumber,
  clampString,
  formatCurrency,
  formatTimestamp,
  PRODUCT_CATEGORIES,
  sanitizeId,
} from '../utils/validation';
import { ProductVisual } from './ProductVisual';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  products: Product[];
  lang: Language;
  t: Translations;
  onSignInGoogle: () => Promise<void>;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'setup';

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'preparing',
  'ready',
  'out_for_delivery',
  'completed',
  'cancelled',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  isAdmin,
  products,
  lang,
  t,
  onSignInGoogle,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [adminIds, setAdminIds] = useState<string[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [syncingSamples, setSyncingSamples] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Product Editor Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formNameSo, setFormNameSo] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDescSo, setFormDescSo] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('espresso');
  const [formPrice, setFormPrice] = useState('4.50');
  const [formOriginalPrice, setFormOriginalPrice] = useState('');
  const [formPrepTime, setFormPrepTime] = useState('4');
  const [formImageUrl, setFormImageUrl] = useState(STUDIO_IMAGES.espresso);
  const [formFeatured, setFormFeatured] = useState(false);
  const [formPopular, setFormPopular] = useState(false);
  const [formOffer, setFormOffer] = useState(false);
  const [formAvailable, setFormAvailable] = useState(true);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // Inline quick price edits
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user || !isAdmin) return;

    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        setOrders(snap.docs.map((d) => d.data() as Order));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const loadCustomersAndAdmins = async () => {
      try {
        const custSnap = await getDocs(query(collection(db, 'users'), limit(100)));
        setCustomers(custSnap.docs.map((d) => d.data() as UserProfile));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }

      try {
        const adminSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
        setAdminIds(adminSnap.docs.map((d) => d.id));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'admins');
      }
    };

    void loadCustomersAndAdmins();
    return unsubOrders;
  }, [user, isAdmin]);

  // Analytics calculations
  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const grossRevenue = activeOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const avgTicket = activeOrders.length > 0 ? grossRevenue / activeOrders.length : 0;

    const productCategoryMap = new Map<string, ProductCategory>();
    products.forEach((p) => productCategoryMap.set(p.id, p.category));

    const categoryTotals: Record<ProductCategory, number> = {
      espresso: 0,
      cappuccino: 0,
      latte: 0,
      mocha: 0,
      'iced-coffee': 0,
      tea: 0,
      'snacks-desserts': 0,
    };

    activeOrders.forEach((order) => {
      order.items.forEach((item) => {
        const cat = productCategoryMap.get(item.productId) || 'espresso';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + item.price * item.quantity;
      });
    });

    const maxCategoryRev = Math.max(1, ...Object.values(categoryTotals));

    return {
      grossRevenue,
      totalOrders: orders.length,
      avgTicket,
      activeCustomers: customers.length,
      categoryTotals,
      maxCategoryRev,
    };
  }, [orders, customers.length, products]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormNameSo('');
    setFormDesc('');
    setFormDescSo('');
    setFormCategory('espresso');
    setFormPrice('4.95');
    setFormOriginalPrice('');
    setFormPrepTime('4');
    setFormImageUrl(STUDIO_IMAGES.espresso);
    setFormFeatured(false);
    setFormPopular(false);
    setFormOffer(false);
    setFormAvailable(true);
    setUploadProgress(null);
    setUploadError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormNameSo(product.nameSo);
    setFormDesc(product.description);
    setFormDescSo(product.descriptionSo);
    setFormCategory(product.category);
    setFormPrice(product.price.toFixed(2));
    setFormOriginalPrice(product.originalPrice ? product.originalPrice.toFixed(2) : '');
    setFormPrepTime(String(product.prepTimeMinutes));
    setFormImageUrl(product.imageUrl);
    setFormFeatured(product.featured);
    setFormPopular(product.popular);
    setFormOffer(product.isSpecialOffer);
    setFormAvailable(product.available);
    setUploadProgress(null);
    setUploadError(null);
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadProgress(0);
    const idForFile = editingProduct?.id || sanitizeId(formName || `product_${Date.now()}`);
    try {
      const downloadUrl = await uploadProductImage(file, idForFile, (pct) =>
        setUploadProgress(pct)
      );
      setFormImageUrl(downloadUrl);
      setUploadProgress(null);
    } catch (err) {
      setUploadProgress(null);
      setUploadError(
        err instanceof Error
          ? `Storage upload failed (${err.message}). Ensure storage.rules are deployed or choose a studio preset below.`
          : 'Storage upload failed.'
      );
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    const productId = editingProduct?.id || sanitizeId(formName || `item_${Date.now()}`);
    const parsedPrice = clampNumber(parseFloat(formPrice), 0.25, 500);
    const parsedOriginal = formOriginalPrice.trim()
      ? clampNumber(parseFloat(formOriginalPrice), 0, 500)
      : undefined;

    const payload: Record<string, unknown> = {
      id: productId,
      name: clampString(formName, 100, 'Artisan Coffee'),
      nameSo: clampString(formNameSo, 100, clampString(formName, 100, 'Qaxwe')),
      description: clampString(formDesc, 500, 'Handcrafted coffee house beverage.'),
      descriptionSo: clampString(
        formDescSo,
        500,
        clampString(formDesc, 500, 'Cabitaan si gaar ah loo diyaariyay.')
      ),
      category: formCategory,
      price: parsedPrice,
      imageUrl: clampString(formImageUrl, 2000, ''),
      featured: formFeatured,
      popular: formPopular,
      isSpecialOffer: formOffer,
      available: formAvailable,
      prepTimeMinutes: Math.min(60, Math.max(1, Math.round(parseFloat(formPrepTime) || 4))),
      updatedAt: serverTimestamp(),
    };

    if (parsedOriginal !== undefined && parsedOriginal > 0) {
      payload.originalPrice = parsedOriginal;
    }

    try {
      const targetRef = doc(db, 'products', productId);
      const existingSnap = await getDoc(targetRef);
      if (existingSnap.exists()) {
        await updateDoc(targetRef, payload);
      } else {
        await setDoc(targetRef, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${productId}`);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleQuickPriceSave = async (product: Product) => {
    const raw = priceDrafts[product.id];
    if (raw === undefined) return;
    const nextPrice = clampNumber(parseFloat(raw), 0.25, 500);
    try {
      const targetRef = doc(db, 'products', product.id);
      const existingSnap = await getDoc(targetRef);
      if (existingSnap.exists()) {
        await updateDoc(targetRef, {
          price: nextPrice,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(targetRef, {
          id: product.id,
          name: product.name,
          nameSo: product.nameSo,
          description: product.description,
          descriptionSo: product.descriptionSo,
          category: product.category,
          price: nextPrice,
          ...(product.originalPrice ? { originalPrice: product.originalPrice } : {}),
          imageUrl: product.imageUrl,
          featured: product.featured,
          popular: product.popular,
          isSpecialOffer: product.isSpecialOffer,
          available: product.available,
          prepTimeMinutes: product.prepTimeMinutes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setPriceDrafts((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleSyncSampleCatalog = async () => {
    setSyncingSamples(true);
    setSyncMessage(null);
    try {
      // Write in two bounded batches (<= 10 docs per batch)
      const chunks = [SAMPLE_PRODUCTS.slice(0, 8), SAMPLE_PRODUCTS.slice(8)];
      for (const chunk of chunks) {
        if (chunk.length === 0) continue;
        const batch = writeBatch(db);
        chunk.forEach((p) => {
          const refDoc = doc(db, 'products', p.id);
          batch.set(refDoc, {
            ...p,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }
      setSyncMessage(t.admin.syncSuccess);
      window.setTimeout(() => setSyncMessage(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setSyncingSamples(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleMarkOrderPaid = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentStatus: 'paid',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleToggleCustomerAdmin = async (customer: UserProfile) => {
    if (!user) return;
    const currentlyAdmin = adminIds.includes(customer.userId) || customer.role === 'admin';
    try {
      if (currentlyAdmin) {
        await deleteDoc(doc(db, 'admins', customer.userId));
        await updateDoc(doc(db, 'users', customer.userId), {
          role: 'customer',
          updatedAt: serverTimestamp(),
        });
        setAdminIds((prev) => prev.filter((id) => id !== customer.userId));
        setCustomers((prev) =>
          prev.map((c) => (c.userId === customer.userId ? { ...c, role: 'customer' } : c))
        );
      } else {
        await setDoc(doc(db, 'admins', customer.userId), {
          userId: customer.userId,
          email: customer.email,
          grantedBy: user.uid,
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'users', customer.userId), {
          role: 'admin',
          updatedAt: serverTimestamp(),
        });
        setAdminIds((prev) => [...prev, customer.userId]);
        setCustomers((prev) =>
          prev.map((c) => (c.userId === customer.userId ? { ...c, role: 'admin' } : c))
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${customer.userId}`);
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-2xl p-10">
          <div className="w-12 h-12 rounded-full bg-[#F2EAE0] text-[#1A130E] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-display font-semibold text-[#1A130E] mb-2">
            {t.admin.restrictedTitle}
          </h1>
          <p className="text-sm text-[#594131] mb-6 leading-relaxed">
            {t.admin.restrictedDesc}
          </p>
          {!user ? (
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              className="px-6 py-3 bg-[#1A130E] text-[#FAF6F0] text-sm font-semibold rounded-lg hover:bg-[#291D15] transition-colors cursor-pointer"
            >
              {t.account.signInGoogle}
            </button>
          ) : (
            <p className="text-xs text-[#594131] bg-[#F2EAE0] px-4 py-3 rounded-lg inline-block">
              Signed in as <span className="font-mono font-medium">{user.email}</span> · Role: Customer
            </p>
          )}
        </div>
      </div>
    );
  }

  const filteredAdminProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.nameSo} ${p.category}`.toLowerCase().includes(q);
  });

  const filteredOrders =
    orderStatusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.admin.overviewTab, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: t.admin.productsTab, icon: <Coffee className="w-4 h-4" /> },
    { id: 'orders', label: t.admin.ordersTab, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'customers', label: t.admin.customersTab, icon: <Users className="w-4 h-4" /> },
    { id: 'setup', label: t.admin.setupTab, icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-[#1A130E] text-[#FAF6F0] rounded-xl p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#D8AD60] font-semibold mb-1">
              {t.brand}
            </p>
            <h1 className="text-lg font-display font-semibold mb-5">{t.admin.title}</h1>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#C69749] text-[#110B08]'
                      : 'text-[#FAF6F0]/80 hover:bg-[#291D15] hover:text-[#FAF6F0]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-5">
                  <p className="text-xs text-[#594131] mb-1">{t.admin.totalRevenue}</p>
                  <p className="text-2xl font-display font-semibold text-[#1A130E] tabular-nums">
                    {formatCurrency(stats.grossRevenue)}
                  </p>
                </div>
                <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-5">
                  <p className="text-xs text-[#594131] mb-1">{t.admin.totalOrders}</p>
                  <p className="text-2xl font-display font-semibold text-[#1A130E] tabular-nums">
                    {stats.totalOrders}
                  </p>
                </div>
                <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-5">
                  <p className="text-xs text-[#594131] mb-1">{t.admin.avgOrderValue}</p>
                  <p className="text-2xl font-display font-semibold text-[#1A130E] tabular-nums">
                    {formatCurrency(stats.avgTicket)}
                  </p>
                </div>
                <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-5">
                  <p className="text-xs text-[#594131] mb-1">{t.admin.activeCustomers}</p>
                  <p className="text-2xl font-display font-semibold text-[#1A130E] tabular-nums">
                    {stats.activeCustomers}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6">
                  <h2 className="text-base font-display font-semibold text-[#1A130E] mb-4">
                    {t.admin.categoryBreakdown}
                  </h2>
                  <div className="space-y-3.5">
                    {PRODUCT_CATEGORIES.map((cat) => {
                      const val = stats.categoryTotals[cat] || 0;
                      const pct = Math.round((val / stats.maxCategoryRev) * 100);
                      return (
                        <div key={cat}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-medium text-[#1A130E]">
                              {t.categories[cat]}
                            </span>
                            <span className="tabular-nums font-semibold text-[#594131]">
                              {formatCurrency(val)}
                            </span>
                          </div>
                          <div className="h-2 bg-[#F2EAE0] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#C69749] rounded-full"
                              style={{ width: `${Math.max(val > 0 ? 6 : 0, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6">
                  <h2 className="text-base font-display font-semibold text-[#1A130E] mb-4">
                    {t.admin.recentOrders}
                  </h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-[#594131] py-8 text-center">
                      {t.account.noOrders}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E5D9C8] text-[11px] uppercase tracking-wider text-[#594131]">
                            <th className="py-2.5 pr-4">Order</th>
                            <th className="py-2.5 pr-4">Customer</th>
                            <th className="py-2.5 pr-4">Status</th>
                            <th className="py-2.5 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5D9C8] text-sm">
                          {orders.slice(0, 6).map((o) => (
                            <tr key={o.id} className="h-10">
                              <td className="py-2.5 pr-4 font-mono text-xs font-semibold">
                                {o.orderNumber}
                              </td>
                              <td className="py-2.5 pr-4 text-[#1A130E] truncate max-w-[140px]">
                                {o.customerName}
                              </td>
                              <td className="py-2.5 pr-4 text-xs font-medium text-[#A77A31]">
                                {t.tracking.statuses[o.status]}
                              </td>
                              <td className="py-2.5 text-right font-semibold tabular-nums">
                                {formatCurrency(o.total)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'products' && (
            <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder={t.menu.searchPlaceholder}
                  className="px-3.5 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm w-full sm:w-72 focus:outline-none focus:border-[#C69749]"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={syncingSamples}
                    onClick={() => void handleSyncSampleCatalog()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E5D9C8] bg-[#FAF6F0] text-xs font-semibold text-[#1A130E] rounded-lg hover:border-[#C69749] transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingSamples ? 'animate-spin' : ''}`} />
                    <span>{t.admin.syncSamples}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.admin.addProduct}</span>
                  </button>
                </div>
              </div>

              {syncMessage && (
                <p className="text-xs font-medium text-[#166534] bg-[#DCFCE7] px-3 py-2 rounded-lg">
                  {syncMessage}
                </p>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5D9C8] text-[11px] uppercase tracking-wider text-[#594131]">
                      <th className="py-3 pr-4">Item</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Price ($)</th>
                      <th className="py-3 pr-4">Flags</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5D9C8] text-sm">
                    {filteredAdminProducts.map((p) => {
                      const draft = priceDrafts[p.id];
                      return (
                        <tr key={p.id}>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#1A130E] shrink-0">
                                <ProductVisual
                                  imageUrl={p.imageUrl}
                                  alt={p.name}
                                  category={p.category}
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-[#1A130E] truncate max-w-[200px]">
                                  {lang === 'so' ? p.nameSo : p.name}
                                </p>
                                <p className="text-xs text-[#594131] truncate max-w-[200px]">
                                  {lang === 'so' ? p.name : p.nameSo}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#594131] whitespace-nowrap">
                            {t.categories[p.category]}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="0.05"
                                min="0.25"
                                max="500"
                                value={draft ?? p.price.toFixed(2)}
                                onChange={(e) =>
                                  setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                                }
                                aria-label={`Price for ${p.name}`}
                                className="w-20 px-2 py-1 bg-[#FAF6F0] border border-[#E5D9C8] rounded text-xs font-mono tabular-nums"
                              />
                              {draft !== undefined && (
                                <button
                                  type="button"
                                  onClick={() => void handleQuickPriceSave(p)}
                                  className="px-2 py-1 bg-[#C69749] text-[#110B08] text-[11px] font-semibold rounded cursor-pointer"
                                >
                                  Save
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#594131] whitespace-nowrap">
                            {[
                              p.available ? 'In Stock' : 'Sold Out',
                              p.featured ? t.admin.featuredFlag : null,
                              p.isSpecialOffer ? t.admin.offerFlag : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                aria-label={`Edit ${p.name}`}
                                className="p-2 border border-[#E5D9C8] rounded-lg text-[#1A130E] hover:border-[#C69749] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteProduct(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="p-2 border border-[#E5D9C8] rounded-lg text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <button
                  type="button"
                  onClick={() => setOrderStatusFilter('all')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    orderStatusFilter === 'all'
                      ? 'bg-[#1A130E] text-[#FAF6F0]'
                      : 'bg-[#F2EAE0] text-[#594131]'
                  }`}
                >
                  {t.menu.allCategories} ({orders.length})
                </button>
                {ORDER_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      orderStatusFilter === st
                        ? 'bg-[#1A130E] text-[#FAF6F0]'
                        : 'bg-[#F2EAE0] text-[#594131]'
                    }`}
                  >
                    {t.tracking.statuses[st]}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-sm text-[#594131] py-8 text-center">{t.account.noOrders}</p>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 bg-[#FAF6F0] border border-[#E5D9C8] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#594131]">
                          <span className="font-mono font-semibold text-[#1A130E]">
                            {order.orderNumber}
                          </span>
                          <span>·</span>
                          <span className="font-medium text-[#1A130E]">{order.customerName}</span>
                          <span>·</span>
                          <span>{formatTimestamp(order.createdAt, lang)}</span>
                          <span>·</span>
                          <span className="uppercase">{order.paymentMethod} ({order.paymentStatus})</span>
                        </div>
                        <p className="text-sm text-[#1A130E]">
                          {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                        </p>
                        {order.notes && (
                          <p className="text-xs text-[#A77A31]">Note: {order.notes}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <span className="text-base font-semibold tabular-nums text-[#1A130E]">
                          {formatCurrency(order.total)}
                        </span>

                        {order.paymentStatus === 'pending' && (
                          <button
                            type="button"
                            onClick={() => void handleMarkOrderPaid(order.id)}
                            className="px-3 py-1.5 bg-[#F2EAE0] text-[#1A130E] text-xs font-semibold rounded-lg hover:bg-[#C69749] cursor-pointer"
                          >
                            {t.admin.markPaid}
                          </button>
                        )}

                        <select
                          value={order.status}
                          onChange={(e) =>
                            void handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          aria-label={`Order status for ${order.orderNumber}`}
                          className="px-3 py-1.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-xs font-semibold text-[#1A130E] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {t.tracking.statuses[st]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5D9C8] text-[11px] uppercase tracking-wider text-[#594131]">
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Email & Phone</th>
                    <th className="py-3 pr-4 text-right">Orders</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 text-right">Permissions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D9C8] text-sm">
                  {customers.map((c) => {
                    const custOrders = orders.filter((o) => o.userId === c.userId);
                    const isCustAdmin = adminIds.includes(c.userId) || c.role === 'admin';
                    return (
                      <tr key={c.userId}>
                        <td className="py-3 pr-4 font-semibold text-[#1A130E]">
                          {c.displayName}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#594131]">
                          <div>{c.email}</div>
                          <div>{c.phone || '—'}</div>
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          {custOrders.length}
                        </td>
                        <td className="py-3 pr-4 text-xs font-semibold uppercase text-[#A77A31]">
                          {isCustAdmin ? 'Admin' : 'Customer'}
                        </td>
                        <td className="py-3 text-right">
                          {c.userId !== user.uid && (
                            <button
                              type="button"
                              onClick={() => void handleToggleCustomerAdmin(c)}
                              className="px-3 py-1.5 border border-[#E5D9C8] rounded-lg text-xs font-semibold hover:border-[#C69749] cursor-pointer"
                            >
                              {isCustAdmin ? t.admin.revokeAdmin : t.admin.grantAdmin}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'setup' && (
            <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 space-y-5 text-sm text-[#594131] leading-relaxed">
              <h2 className="text-xl font-display font-semibold text-[#1A130E]">
                Production Deployment & Integrations Guide
              </h2>
              <div className="space-y-2">
                <h3 className="font-semibold text-[#1A130E]">1. Firebase Authentication</h3>
                <p>
                  Google Sign-In is pre-configured. To enable Email & Password accounts, open Firebase Console → Authentication → Sign-in method and enable <strong>Email/Password</strong>.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-[#1A130E]">2. Cloud Firestore Security Rules</h3>
                <p>
                  Hardened rules in <code className="font-mono text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">firestore.rules</code> enforce admin-only product/price writes, customer PII isolation, verified email checks, and order state locking.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-[#1A130E]">3. Firebase Storage</h3>
                <p>
                  Deploy <code className="font-mono text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">storage.rules</code> via <code className="font-mono text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">firebase deploy --only storage</code> to enable direct product image uploads from the Menu & Prices tab.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-[#1A130E]">4. Online Payment Webhooks</h3>
                <p>
                  Cash, Online Card, and EVC Plus checkout flows create structured orders in <code className="font-mono text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">/orders</code>. Connect Stripe Checkout or local EVC Plus merchant APIs via a server-side webhook that updates <code className="font-mono text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">paymentStatus</code> to <code className="font-mono text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">&apos;paid&apos;</code>.
                </p>
              </div>
              <div className="pt-4 border-t border-[#E5D9C8] flex flex-wrap items-center gap-3">
                <a
                  href="/coffee-house.html"
                  download="coffee-house.html"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors"
                >
                  Download Single-File HTML (coffee-house.html)
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#110B08]/65 p-4">
          <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5D9C8] mb-5">
              <h2 className="text-xl font-display font-semibold text-[#1A130E]">
                {editingProduct ? t.admin.editProduct : t.admin.addProduct}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#594131] hover:bg-[#F2EAE0] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.productNameEn}
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.productNameSo}
                  </label>
                  <input
                    type="text"
                    required
                    value={formNameSo}
                    onChange={(e) => setFormNameSo(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.productDescEn}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.productDescSo}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formDescSo}
                    onChange={(e) => setFormDescSo(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.categoryLabel}
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-xs font-medium"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.priceLabel}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.25"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.originalPriceLabel}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.admin.prepTimeLabel}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={formPrepTime}
                    onChange={(e) => setFormPrepTime(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              {/* Image Upload & Studio Presets */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#594131]">
                  {t.admin.imageLabel}
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://... or /src/assets/..."
                    className="flex-1 px-3.5 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-xs"
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#F2EAE0] text-[#1A130E] text-xs font-semibold rounded-lg hover:bg-[#E5D9C8] cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadProgress !== null
                        ? `${t.admin.uploading} ${uploadProgress}%`
                        : t.admin.uploadImage}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleImageUpload(e)}
                      className="hidden"
                    />
                  </label>
                </div>
                {uploadError && (
                  <p className="text-xs text-[#991B1B]">{uploadError}</p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(STUDIO_IMAGES)
                    .filter(([k]) => k !== 'hero')
                    .map(([key, url]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFormImageUrl(url)}
                        className={`px-2.5 py-1 text-[11px] rounded border cursor-pointer ${
                          formImageUrl === url
                            ? 'bg-[#1A130E] text-[#FAF6F0] border-[#1A130E]'
                            : 'bg-[#FAF6F0] text-[#594131] border-[#E5D9C8]'
                        }`}
                      >
                        Preset: {key}
                      </button>
                    ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A130E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formAvailable}
                    onChange={(e) => setFormAvailable(e.target.checked)}
                  />
                  <span>{t.admin.availableFlag}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A130E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                  />
                  <span>{t.admin.featuredFlag}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A130E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formPopular}
                    onChange={(e) => setFormPopular(e.target.checked)}
                  />
                  <span>{t.admin.popularFlag}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A130E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formOffer}
                    onChange={(e) => setFormOffer(e.target.checked)}
                  />
                  <span>{t.admin.offerFlag}</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5D9C8]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 border border-[#E5D9C8] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors cursor-pointer"
                >
                  {t.admin.saveProduct}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
