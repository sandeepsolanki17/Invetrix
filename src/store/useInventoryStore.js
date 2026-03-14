import { create } from 'zustand';
import {
  PRODUCTS, RECEIPTS, DELIVERIES, TRANSFERS,
  ADJUSTMENTS, WAREHOUSES, CATEGORIES, REORDER_RULES, MOVE_HISTORY,
} from './mockData';

const useInventoryStore = create((set, get) => ({
  products: [...PRODUCTS],
  receipts: [...RECEIPTS],
  deliveries: [...DELIVERIES],
  transfers: [...TRANSFERS],
  adjustments: [...ADJUSTMENTS],
  warehouses: [...WAREHOUSES],
  categories: [...CATEGORIES],
  reorderRules: [...REORDER_RULES],
  moveHistory: [...MOVE_HISTORY],

  // ── Products ───────────────────────────────
  addProduct: (product) => {
    const id = 'P' + String(get().products.length + 1).padStart(3, '0');
    set((s) => ({ products: [...s.products, { ...product, id }] }));
  },
  updateProduct: (id, data) => {
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
    }));
  },
  deleteProduct: (id) => {
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
  },

  // ── Receipts ───────────────────────────────
  addReceipt: (receipt) => {
    const id = 'R' + String(get().receipts.length + 1).padStart(3, '0');
    set((s) => ({ receipts: [...s.receipts, { ...receipt, id }] }));
  },
  updateReceiptStatus: (id, status) => {
    set((s) => ({
      receipts: s.receipts.map((r) =>
        r.id === id ? { ...r, status, ...(status === 'Done' ? { actualDate: new Date().toISOString().split('T')[0] } : {}) } : r
      ),
    }));
  },
  validateReceipt: (id) => {
    const state = get();
    const receipt = state.receipts.find((r) => r.id === id);
    if (!receipt) return;

    const updatedProducts = [...state.products];
    const newMoves = [];

    receipt.products.forEach((line) => {
      const pIdx = updatedProducts.findIndex((p) => p.id === line.productId);
      if (pIdx !== -1) {
        const qty = line.receivedQty || line.expectedQty;
        updatedProducts[pIdx] = {
          ...updatedProducts[pIdx],
          totalStock: updatedProducts[pIdx].totalStock + qty,
          availableStock: updatedProducts[pIdx].availableStock + qty,
        };
        newMoves.push({
          id: 'MH' + String(state.moveHistory.length + newMoves.length + 1).padStart(3, '0'),
          date: new Date().toISOString(),
          type: 'Receipt',
          refNo: receipt.refNo,
          productName: line.name,
          sku: line.sku,
          fromLocation: receipt.supplier,
          toLocation: receipt.destinationWarehouse,
          qty,
          unit: line.unit,
          doneBy: receipt.createdBy,
        });
      }
    });

    set((s) => ({
      receipts: s.receipts.map((r) =>
        r.id === id ? { ...r, status: 'Done', actualDate: new Date().toISOString().split('T')[0] } : r
      ),
      products: updatedProducts,
      moveHistory: [...newMoves, ...s.moveHistory],
    }));
  },

  // ── Deliveries ─────────────────────────────
  addDelivery: (delivery) => {
    const id = 'D' + String(get().deliveries.length + 1).padStart(3, '0');
    set((s) => ({ deliveries: [...s.deliveries, { ...delivery, id }] }));
  },
  updateDeliveryStatus: (id, status) => {
    set((s) => ({
      deliveries: s.deliveries.map((d) =>
        d.id === id ? { ...d, status, ...(status === 'Done' ? { actualDate: new Date().toISOString().split('T')[0] } : {}) } : d
      ),
    }));
  },
  validateDelivery: (id) => {
    const state = get();
    const delivery = state.deliveries.find((d) => d.id === id);
    if (!delivery) return;

    const updatedProducts = [...state.products];
    const newMoves = [];

    delivery.products.forEach((line) => {
      const pIdx = updatedProducts.findIndex((p) => p.id === line.productId);
      if (pIdx !== -1) {
        updatedProducts[pIdx] = {
          ...updatedProducts[pIdx],
          totalStock: Math.max(0, updatedProducts[pIdx].totalStock - line.qty),
          availableStock: Math.max(0, updatedProducts[pIdx].availableStock - line.qty),
        };
        newMoves.push({
          id: 'MH' + String(state.moveHistory.length + newMoves.length + 1).padStart(3, '0'),
          date: new Date().toISOString(),
          type: 'Delivery',
          refNo: delivery.refNo,
          productName: line.name,
          sku: line.sku,
          fromLocation: delivery.sourceWarehouse,
          toLocation: delivery.customer,
          qty: line.qty,
          unit: line.unit,
          doneBy: delivery.createdBy,
        });
      }
    });

    set((s) => ({
      deliveries: s.deliveries.map((d) =>
        d.id === id ? { ...d, status: 'Done', actualDate: new Date().toISOString().split('T')[0] } : d
      ),
      products: updatedProducts,
      moveHistory: [...newMoves, ...s.moveHistory],
    }));
  },

  // ── Transfers ──────────────────────────────
  addTransfer: (transfer) => {
    const id = 'T' + String(get().transfers.length + 1).padStart(3, '0');
    set((s) => ({ transfers: [...s.transfers, { ...transfer, id }] }));
  },
  updateTransferStatus: (id, status) => {
    set((s) => ({
      transfers: s.transfers.map((t) =>
        t.id === id ? { ...t, status } : t
      ),
    }));
  },
  validateTransfer: (id) => {
    const state = get();
    const transfer = state.transfers.find((t) => t.id === id);
    if (!transfer) return;

    const newMoves = [];
    transfer.products.forEach((line) => {
      newMoves.push({
        id: 'MH' + String(state.moveHistory.length + newMoves.length + 1).padStart(3, '0'),
        date: new Date().toISOString(),
        type: 'Transfer',
        refNo: transfer.refNo,
        productName: line.name,
        sku: line.sku || '',
        fromLocation: transfer.fromWarehouse,
        toLocation: transfer.toWarehouse,
        qty: line.qty,
        unit: line.unit,
        doneBy: transfer.createdBy,
      });
    });

    set((s) => ({
      transfers: s.transfers.map((t) =>
        t.id === id ? { ...t, status: 'Done' } : t
      ),
      moveHistory: [...newMoves, ...s.moveHistory],
    }));
  },

  // ── Adjustments ────────────────────────────
  addAdjustment: (adj) => {
    const id = 'A' + String(get().adjustments.length + 1).padStart(3, '0');
    set((s) => ({ adjustments: [...s.adjustments, { ...adj, id }] }));
  },
  applyAdjustment: (id) => {
    const state = get();
    const adj = state.adjustments.find((a) => a.id === id);
    if (!adj) return;

    const updatedProducts = state.products.map((p) => {
      if (p.id === adj.productId) {
        const newTotal = p.totalStock + adj.difference;
        return {
          ...p,
          totalStock: Math.max(0, newTotal),
          availableStock: Math.max(0, p.availableStock + adj.difference),
        };
      }
      return p;
    });

    const moveType = adj.difference >= 0 ? 'Adjustment+' : 'Adjustment-';
    const newMove = {
      id: 'MH' + String(state.moveHistory.length + 1).padStart(3, '0'),
      date: new Date().toISOString(),
      type: moveType,
      refNo: adj.refNo,
      productName: adj.productName,
      sku: adj.sku,
      fromLocation: adj.difference < 0 ? adj.location : '—',
      toLocation: adj.difference >= 0 ? adj.location : '—',
      qty: Math.abs(adj.difference),
      unit: updatedProducts.find((p) => p.id === adj.productId)?.unit || 'units',
      doneBy: adj.createdBy,
    };

    set((s) => ({
      adjustments: s.adjustments.map((a) =>
        a.id === id ? { ...a, status: 'Applied' } : a
      ),
      products: updatedProducts,
      moveHistory: [newMove, ...s.moveHistory],
    }));
  },

  // ── Warehouses ─────────────────────────────
  addWarehouse: (wh) => {
    const id = 'W' + String(get().warehouses.length + 1).padStart(3, '0');
    set((s) => ({ warehouses: [...s.warehouses, { ...wh, id, locations: wh.locations || [] }] }));
  },
  updateWarehouse: (id, data) => {
    set((s) => ({
      warehouses: s.warehouses.map((w) => (w.id === id ? { ...w, ...data } : w)),
    }));
  },
  deleteWarehouse: (id) => {
    set((s) => ({ warehouses: s.warehouses.filter((w) => w.id !== id) }));
  },

  // ── Categories ─────────────────────────────
  addCategory: (cat) => {
    const id = 'C' + String(get().categories.length + 1).padStart(3, '0');
    set((s) => ({ categories: [...s.categories, { ...cat, id, productCount: 0 }] }));
  },
  updateCategory: (id, data) => {
    set((s) => ({
      categories: s.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
    }));
  },
  deleteCategory: (id) => {
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
  },

  // ── Reorder Rules ──────────────────────────
  addReorderRule: (rule) => {
    const id = 'RR' + String(get().reorderRules.length + 1).padStart(3, '0');
    const product = get().products.find((p) => p.id === rule.productId);
    const isTriggered = product ? product.totalStock <= rule.minStock : false;
    set((s) => ({ reorderRules: [...s.reorderRules, { ...rule, id, isTriggered }] }));
  },
  toggleReorderRule: (id) => {
    set((s) => ({
      reorderRules: s.reorderRules.map((r) =>
        r.id === id ? { ...r, isActive: !r.isActive } : r
      ),
    }));
  },
  deleteReorderRule: (id) => {
    set((s) => ({ reorderRules: s.reorderRules.filter((r) => r.id !== id) }));
  },
}));

export default useInventoryStore;
