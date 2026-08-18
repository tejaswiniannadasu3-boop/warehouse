// Main Application Coordinator & Orchestrator for Smart Warehouse Operations and Intelligent Order Fulfillment System
import { store } from './store.js';
import { calculateWarehouseHealth } from './intelligence/health-score.js';
import { generateDecisionCards } from './intelligence/decision-engine.js';
import { runScenario } from './simulation/scenario-runner.js';

// Import View Components
import { renderDecisionCenter } from './components/decision-center.js';
import { renderOrderManager } from './components/order-manager.js';
import { renderInventoryViewer } from './components/inventory-viewer.js';
import { renderWarehouseMap } from './components/warehouse-map.js';
import { renderPickingStation } from './components/picking-station.js';
import { renderPackingStation } from './components/packing-station.js';
import { renderExceptionBoard } from './components/exception-board.js';
import { renderReorderCenter } from './components/reorder-center.js';
import { renderBottleneckView } from './components/bottleneck-view.js';
import { renderAnalyticsView } from './components/analytics-view.js';

class SmartWarehouseApp {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = true;
    this.init();
  }

  init() {
    window.app = this;
    this.setupAudio();
    this.setupNavigation();
    this.setupSimulationBar();
    this.setupThemeToggle();

    // Subscribe to state updates
    store.subscribe((state) => {
      this.updateHeaderStats(state);
      this.renderCurrentView();
    });

    // Initial render
    this.updateHeaderStats(store.getState());
    this.renderCurrentView();

    // Global Keyboards
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === '1') store.setView('decision-center');
      else if (e.key === '2') store.setView('orders');
      else if (e.key === '3') store.setView('inventory');
      else if (e.key === '4') store.setView('warehouse-map');
      else if (e.key === '5') store.setView('picking');
      else if (e.key === '6') store.setView('packing');
      else if (e.key === '7') store.setView('exceptions');
      else if (e.key === '8') store.setView('reorders');
      else if (e.key === '9') store.setView('bottlenecks');
      else if (e.key === '0') store.setView('analytics');
    });

    console.log('Smart Warehouse Operations and Intelligent Order Fulfillment System Initialized.');
  }

  setupAudio() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
    } catch (e) {
      console.warn('Web Audio API not supported in this environment');
    }
  }

  playSound(type = 'click') {
    if (!this.soundEnabled || !this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'action') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'alert') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch (e) {
      // Ignore audio error
    }
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div style="font-size: 1.1rem;">
        ${type === 'success' ? '✓' : type === 'critical' ? '🔴' : type === 'warning' ? '⚠️' : 'ℹ️'}
      </div>
      <div style="flex: 1;">${message}</div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 200ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3800);
  }

  updateHeaderStats(state) {
    const health = calculateWarehouseHealth(state);
    const { summaryCounts } = generateDecisionCards(state);

    // Update Health Pill
    const healthPill = document.getElementById('top-health-pill');
    const healthScoreText = document.getElementById('top-health-score');
    const healthRatingText = document.getElementById('top-health-rating');

    if (healthScoreText) healthScoreText.textContent = `${health.score}`;
    if (healthRatingText) healthRatingText.textContent = health.ratingLabel;

    // Update Sidebar Badges
    const badgeDecisions = document.getElementById('badge-nav-decisions');
    if (badgeDecisions) {
      badgeDecisions.textContent = summaryCounts.critical > 0 ? `${summaryCounts.critical} Crit` : 'Active';
      badgeDecisions.className = `nav-badge ${summaryCounts.critical > 0 ? 'badge-critical' : 'badge-neutral'}`;
    }

    const badgeOrders = document.getElementById('badge-nav-orders');
    if (badgeOrders) {
      badgeOrders.textContent = `${state.orders.filter(o => o.status !== 'Dispatched').length}`;
    }

    const badgeExceptions = document.getElementById('badge-nav-exceptions');
    if (badgeExceptions) {
      const activeExc = state.exceptions.filter(e => e.status !== 'Resolved').length;
      badgeExceptions.textContent = `${activeExc}`;
      badgeExceptions.className = `nav-badge ${activeExc > 0 ? 'badge-critical' : 'badge-neutral'}`;
    }

    // Ticker Message
    const tickerEl = document.getElementById('ticker-live-message');
    if (tickerEl) {
      tickerEl.textContent = state.lastEventMessage || 'System online. Real-time fulfillment intelligence active.';
    }
  }

  setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = item.getAttribute('data-view');
        store.setView(view);
        this.playSound('click');
      });
    });

    // Health pill click navigates to analytics
    const healthPill = document.getElementById('top-health-pill');
    if (healthPill) {
      healthPill.addEventListener('click', () => {
        store.setView('analytics');
        this.playSound('click');
      });
    }
  }

  setupSimulationBar() {
    const buttons = document.querySelectorAll('.btn-scenario');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const scenario = btn.getAttribute('data-scenario');
        runScenario(scenario);
      });
    });
  }

  setupThemeToggle() {
    const themeSelect = document.getElementById('theme-selector');
    const savedTheme = localStorage.getItem('sw_wms_theme') || 'dark';

    // Apply saved theme
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (themeSelect) {
      themeSelect.value = savedTheme;
      themeSelect.addEventListener('change', (e) => {
        const theme = e.target.value;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('sw_wms_theme', theme);
        this.showToast(`Theme switched to ${themeSelect.options[themeSelect.selectedIndex].text}`, 'info');
        this.playSound('click');
      });
    }

    const soundBtn = document.getElementById('btn-toggle-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        this.soundEnabled = !this.soundEnabled;
        soundBtn.textContent = this.soundEnabled ? '🔊 Sound On' : '🔇 Muted';
        this.showToast(`Sound effects ${this.soundEnabled ? 'enabled' : 'muted'}`, 'info');
      });
    }
  }

  renderCurrentView() {
    const state = store.getState();
    const activeView = state.activeView || 'decision-center';
    const mainContainer = document.getElementById('main-viewport-container');
    if (!mainContainer) return;

    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.getAttribute('data-view') === activeView) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Dispatch to proper view renderer
    switch (activeView) {
      case 'decision-center':
        renderDecisionCenter(mainContainer);
        break;
      case 'orders':
        renderOrderManager(mainContainer);
        break;
      case 'inventory':
        renderInventoryViewer(mainContainer);
        break;
      case 'warehouse-map':
        renderWarehouseMap(mainContainer);
        break;
      case 'picking':
        renderPickingStation(mainContainer);
        break;
      case 'packing':
        renderPackingStation(mainContainer);
        break;
      case 'exceptions':
        renderExceptionBoard(mainContainer);
        break;
      case 'reorders':
        renderReorderCenter(mainContainer);
        break;
      case 'bottlenecks':
        renderBottleneckView(mainContainer);
        break;
      case 'analytics':
        renderAnalyticsView(mainContainer);
        break;
      default:
        renderDecisionCenter(mainContainer);
    }
  }
}

// Instantiate on DOMContentLoaded
window.addEventListener('DOMContentLoaded', () => {
  new SmartWarehouseApp();
});
