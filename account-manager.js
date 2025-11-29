/**
 * Local Storage Account Manager
 * Handles user accounts, authentication, and data management
 */

class AccountManager {
  constructor() {
    this.ACCOUNTS_KEY = 'sync_accounts_v2';
    this.CURRENT_USER_KEY = 'sync_current_user_v2';
    this.SESSION_KEY = 'sync_session_v2';
    this.SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours
  }

  // ====== ACCOUNT OPERATIONS ======
  
  /**
   * Create a new user account
   */
  async createAccount(userData) {
    const { username, password, email, phone, ownerName, shopName } = userData;
    
    // Validation
    if (!this.validateAccountData(userData)) {
      throw new Error('Invalid account data');
    }

    const accounts = this.getAllAccounts();
    
    // Check if username already exists
    if (accounts.find(acc => acc.username === username)) {
      throw new Error('Username already exists');
    }

    // Check if email already exists
    if (accounts.find(acc => acc.email === email)) {
      throw new Error('Email already registered');
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);
    
    // Create account object
    const account = {
      id: this.generateId(),
      username,
      password: hashedPassword,
      email,
      phone,
      ownerName,
      shopName,
      createdAt: Date.now(),
      lastLogin: null,
      isActive: true,
      settings: {
        theme: 'dark',
        currency: 'Rs',
        autoSave: true,
        printAfterBill: true
      },
      stats: {
        totalBills: 0,
        totalRevenue: 0,
        productsCount: 0
      }
    };

    // Save account
    accounts.push(account);
    this.saveAccounts(accounts);
    
    return { success: true, accountId: account.id };
  }

  /**
   * Authenticate user login
   */
  async login(username, password) {
    const accounts = this.getAllAccounts();
    const account = accounts.find(acc => acc.username === username && acc.isActive);
    
    if (!account) {
      throw new Error('Account not found');
    }

    const isValidPassword = await this.verifyPassword(password, account.password);
    if (!isValidPassword) {
      throw new Error('Invalid password');
    }

    // Update last login
    account.lastLogin = Date.now();
    this.saveAccounts(accounts);

    // Create session
    this.createSession(account);
    
    return { success: true, account: this.sanitizeAccount(account) };
  }

  /**
   * Logout current user
   */
  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.CURRENT_USER_KEY);
    return { success: true };
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    const session = this.getCurrentSession();
    if (!session) return false;

    // Check session timeout
    if (Date.now() - session.createdAt > this.SESSION_TIMEOUT) {
      this.logout();
      return false;
    }

    return true;
  }

  /**
   * Get current logged-in user
   */
  getCurrentUser() {
    if (!this.isAuthenticated()) return null;
    
    const session = this.getCurrentSession();
    if (!session) return null;

    const accounts = this.getAllAccounts();
    const account = accounts.find(acc => acc.id === session.userId);
    
    return account ? this.sanitizeAccount(account) : null;
  }

  /**
   * Update user account
   */
  updateAccount(userId, updates) {
    const accounts = this.getAllAccounts();
    const accountIndex = accounts.findIndex(acc => acc.id === userId);
    
    if (accountIndex === -1) {
      throw new Error('Account not found');
    }

    // Merge updates (excluding sensitive fields)
    const allowedFields = ['email', 'phone', 'ownerName', 'shopName', 'settings'];
    const filteredUpdates = {};
    
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    });

    accounts[accountIndex] = { ...accounts[accountIndex], ...filteredUpdates };
    this.saveAccounts(accounts);
    
    return { success: true };
  }

  /**
   * Change user password
   */
  async changePassword(userId, currentPassword, newPassword) {
    const accounts = this.getAllAccounts();
    const account = accounts.find(acc => acc.id === userId);
    
    if (!account) {
      throw new Error('Account not found');
    }

    // Verify current password
    const isValidPassword = await this.verifyPassword(currentPassword, account.password);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await this.hashPassword(newPassword);
    account.password = hashedNewPassword;
    
    this.saveAccounts(accounts);
    return { success: true };
  }

  /**
   * Delete user account
   */
  deleteAccount(userId, password) {
    const accounts = this.getAllAccounts();
    const account = accounts.find(acc => acc.id === userId);
    
    if (!account) {
      throw new Error('Account not found');
    }

    // Verify password before deletion
    const isValidPassword = this.verifyPassword(password, account.password);
    if (!isValidPassword) {
      throw new Error('Invalid password');
    }

    // Mark as inactive instead of deleting (for data integrity)
    account.isActive = false;
    account.deletedAt = Date.now();
    
    this.saveAccounts(accounts);
    
    // Logout if current user
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      this.logout();
    }
    
    return { success: true };
  }

  // ====== DATA MANAGEMENT ======

  /**
   * Get user-specific data key
   */
  getUserDataKey(key) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return null;
    return `${key}_user_${currentUser.id}`;
  }

  /**
   * Save user-specific data
   */
  saveUserData(key, data) {
    const userKey = this.getUserDataKey(key);
    if (!userKey) throw new Error('No authenticated user');
    
    localStorage.setItem(userKey, JSON.stringify(data));
  }

  /**
   * Load user-specific data
   */
  loadUserData(key, defaultValue = null) {
    const userKey = this.getUserDataKey(key);
    if (!userKey) return defaultValue;
    
    try {
      const data = localStorage.getItem(userKey);
      return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.error('Error loading user data:', error);
      return defaultValue;
    }
  }

  /**
   * Update user statistics
   */
  updateUserStats(stats) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return;

    const accounts = this.getAllAccounts();
    const accountIndex = accounts.findIndex(acc => acc.id === currentUser.id);
    
    if (accountIndex !== -1) {
      accounts[accountIndex].stats = { ...accounts[accountIndex].stats, ...stats };
      this.saveAccounts(accounts);
    }
  }

  // ====== UTILITY METHODS ======

  /**
   * Validate account data
   */
  validateAccountData(data) {
    const { username, password, email, phone, ownerName, shopName } = data;
    
    if (!username || username.length < 3) return false;
    if (!password || password.length < 6) return false;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
    if (!phone || !/^[0-9\+\-\s]{7,20}$/.test(phone)) return false;
    if (!ownerName || ownerName.length < 2) return false;
    if (!shopName || shopName.length < 2) return false;
    
    return true;
  }

  /**
   * Hash password using Web Crypto API
   */
  async hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Verify password
   */
  async verifyPassword(password, hashedPassword) {
    const hashedInput = await this.hashPassword(password);
    return hashedInput === hashedPassword;
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return 'acc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Create user session
   */
  createSession(account) {
    const session = {
      userId: account.id,
      username: account.username,
      createdAt: Date.now()
    };
    
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(this.sanitizeAccount(account)));
  }

  /**
   * Get current session
   */
  getCurrentSession() {
    try {
      const session = localStorage.getItem(this.SESSION_KEY);
      return session ? JSON.parse(session) : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Remove sensitive data from account object
   */
  sanitizeAccount(account) {
    const { password, ...sanitized } = account;
    return sanitized;
  }

  /**
   * Get all accounts
   */
  getAllAccounts() {
    try {
      const accounts = localStorage.getItem(this.ACCOUNTS_KEY);
      return accounts ? JSON.parse(accounts) : [];
    } catch (error) {
      console.error('Error loading accounts:', error);
      return [];
    }
  }

  /**
   * Save all accounts
   */
  saveAccounts(accounts) {
    localStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  /**
   * Export user data
   */
  exportUserData() {
    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error('No authenticated user');

    const userData = {
      account: currentUser,
      catalog: this.loadUserData('bill_catalog_v1', []),
      billHistory: this.loadUserData('bill_history_v1', []),
      settings: currentUser.settings,
      exportedAt: Date.now()
    };

    return userData;
  }

  /**
   * Import user data
   */
  importUserData(userData) {
    if (!userData || !userData.account) {
      throw new Error('Invalid user data');
    }

    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error('No authenticated user');

    // Import catalog
    if (userData.catalog) {
      this.saveUserData('bill_catalog_v1', userData.catalog);
    }

    // Import bill history
    if (userData.billHistory) {
      this.saveUserData('bill_history_v1', userData.billHistory);
    }

    // Update settings
    if (userData.settings) {
      this.updateAccount(currentUser.id, { settings: userData.settings });
    }

    return { success: true };
  }

  /**
   * Clear all user data (for account deletion)
   */
  clearUserData(userId) {
    const keys = ['bill_catalog_v1', 'bill_items_v1', 'bill_extras_v1', 'bill_history_v1'];
    
    keys.forEach(key => {
      const userKey = `${key}_user_${userId}`;
      localStorage.removeItem(userKey);
    });
  }

  /**
   * Get account statistics
   */
  getAccountStats() {
    const accounts = this.getAllAccounts().filter(acc => acc.isActive);
    
    return {
      totalAccounts: accounts.length,
      totalRevenue: accounts.reduce((sum, acc) => sum + (acc.stats.totalRevenue || 0), 0),
      totalBills: accounts.reduce((sum, acc) => sum + (acc.stats.totalBills || 0), 0),
      activeUsers: accounts.filter(acc => acc.lastLogin && (Date.now() - acc.lastLogin) < 7 * 24 * 60 * 60 * 1000).length
    };
  }
}

// Export for use in other files
window.AccountManager = AccountManager;