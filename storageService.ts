
import { Staff, Inventory, Loan, Invoice, Payroll, Claim, Transaction, SystemConfig } from '../types';

const STORAGE_KEYS = {
  STAFF: 'eh_staff',
  INVENTORY: 'eh_inventory',
  LOAN: 'eh_loan',
  INVOICE: 'eh_invoice',
  PAYROLL: 'eh_payroll',
  CLAIM: 'eh_claim',
  TRANSACTION: 'eh_transaction',
  CONFIG: 'eh_config'
};

// Track changes to prevent unnecessary syncs
let hasPendingChanges = false;

const get = <T,>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const save = <T,>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
  // Mark as dirty only if it's NOT the config (to avoid infinite sync loops)
  if (key !== STORAGE_KEYS.CONFIG) {
    hasPendingChanges = true;
  }
};

export const storage = {
  getStaff: () => get<Staff>(STORAGE_KEYS.STAFF),
  saveStaff: (data: Staff[]) => save(STORAGE_KEYS.STAFF, data),
  
  getInventory: () => get<Inventory>(STORAGE_KEYS.INVENTORY),
  saveInventory: (data: Inventory[]) => save(STORAGE_KEYS.INVENTORY, data),
  
  getLoans: () => get<Loan>(STORAGE_KEYS.LOAN),
  saveLoans: (data: Loan[]) => save(STORAGE_KEYS.LOAN, data),
  
  getInvoices: () => get<Invoice>(STORAGE_KEYS.INVOICE),
  saveInvoices: (data: Invoice[]) => save(STORAGE_KEYS.INVOICE, data),
  
  getPayroll: () => get<Payroll>(STORAGE_KEYS.PAYROLL),
  savePayroll: (data: Payroll[]) => save(STORAGE_KEYS.PAYROLL, data),
  
  getClaims: () => get<Claim>(STORAGE_KEYS.CLAIM),
  saveClaims: (data: Claim[]) => save(STORAGE_KEYS.CLAIM, data),
  
  getTransactions: () => get<Transaction>(STORAGE_KEYS.TRANSACTION),
  saveTransactions: (data: Transaction[]) => save(STORAGE_KEYS.TRANSACTION, data),

  getConfig: (): SystemConfig => {
    const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
    const FIXED_URL = 'https://script.google.com/macros/s/AKfycbzHodbmUmke0R0FZZZPo6cDOPc8_kjLlwALq-Rid1btzVtkdbuPwJ81EtUtTBOYb-HQ1Q/exec';
    
    const defaultConfig = { 
      google_sheets_url: FIXED_URL, 
      last_sync_date: '-', 
      auto_sync: true, // Default to TRUE as requested
      office_lat: 0,
      office_lng: 0,
      office_radius: 100 
    };

    if (data) {
        const parsed = JSON.parse(data);
        // Force the fixed URL and Auto Sync to TRUE
        return { ...defaultConfig, ...parsed, google_sheets_url: FIXED_URL, auto_sync: true };
    }
    
    return defaultConfig;
  },
  saveConfig: (config: SystemConfig) => {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  },

  // Change tracking methods
  hasChanges: () => hasPendingChanges,
  clearChanges: () => { hasPendingChanges = false; }
};
