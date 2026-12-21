import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HealthResponse, Item } from './models/item.model';
import { ApiService } from './services/api.service';

type ThemeId = 'sakai-agri' | 'harvest-slate' | 'mandi-dark';

interface CommodityQuote {
  name: string;
  price: string;
  unit: string;
  change: string;
  up: boolean;
}

interface SampleLot {
  id: string;
  commodity: string;
  grade: string;
  mandi: string;
  qtyMt: string;
  rate: string;
  moisture: string;
  status: 'Verified' | 'Bidding' | 'Pending';
  side: 'Buy' | 'Sell';
}

@Component({
  selector: 'app-root',
  imports: [FormsModule, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly apiService = inject(ApiService);

  protected readonly activeTheme = signal<ThemeId>('sakai-agri');
  protected readonly activeNav = signal('dashboard');
  protected readonly sidebarOpen = signal(false);

  protected readonly health = signal<HealthResponse | null>(null);
  protected readonly healthLoading = signal(false);
  protected readonly healthError = signal<string | null>(null);

  protected readonly items = signal<Item[]>([]);
  protected readonly itemsLoading = signal(false);
  protected readonly itemsError = signal<string | null>(null);
  protected readonly submitting = signal(false);

  protected title = '';
  protected description = '';

  protected readonly themes: { id: ThemeId; label: string }[] = [
    { id: 'sakai-agri', label: 'Sakai Agri' },
    { id: 'harvest-slate', label: 'Harvest Slate' },
    { id: 'mandi-dark', label: 'Mandi Dark' },
  ];

  protected readonly navGroups = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: '▦' },
        { id: 'rates', label: 'Market Rates', icon: '↗' },
      ],
    },
    {
      label: 'Trading',
      items: [
        { id: 'lots', label: 'Crop Lots', icon: '◫' },
        { id: 'inquiries', label: 'Inquiries / RFQ', icon: '⇄' },
        { id: 'contracts', label: 'Contracts', icon: '▤' },
      ],
    },
    {
      label: 'Parties & Ops',
      items: [
        { id: 'parties', label: 'Farmers & Buyers', icon: '◈' },
        { id: 'logistics', label: 'Logistics', icon: '⛟' },
        { id: 'settlements', label: 'Settlements', icon: '₹' },
      ],
    },
  ];

  protected readonly quotes: CommodityQuote[] = [
    { name: 'Wheat (Sharbati)', price: '₹2,640', unit: '/qtl', change: '+1.8%', up: true },
    { name: 'Basmati 1121', price: '₹4,180', unit: '/qtl', change: '+0.9%', up: true },
    { name: 'Soybean', price: '₹4,415', unit: '/qtl', change: '-0.6%', up: false },
    { name: 'Chana (Desi)', price: '₹6,120', unit: '/qtl', change: '+2.1%', up: true },
    { name: 'Cotton (MCU-5)', price: '₹7,340', unit: '/qtl', change: '-0.4%', up: false },
  ];

  protected readonly sampleLots: SampleLot[] = [
    {
      id: 'LOT-2041',
      commodity: 'Wheat — Lokwan',
      grade: 'Grade A',
      mandi: 'Indore, MP',
      qtyMt: '120.00',
      rate: '₹2,480',
      moisture: '11.4%',
      status: 'Verified',
      side: 'Sell',
    },
    {
      id: 'LOT-2042',
      commodity: 'Basmati Rice 1121',
      grade: 'Export',
      mandi: 'Karnal, HR',
      qtyMt: '85.50',
      rate: '₹4,180',
      moisture: '12.0%',
      status: 'Bidding',
      side: 'Sell',
    },
    {
      id: 'LOT-2043',
      commodity: 'Soybean — Yellow',
      grade: 'FAQ',
      mandi: 'Latur, MH',
      qtyMt: '210.00',
      rate: '₹4,390',
      moisture: '10.2%',
      status: 'Verified',
      side: 'Buy',
    },
    {
      id: 'LOT-2044',
      commodity: 'Chana — Kabuli',
      grade: 'Bold 12mm',
      mandi: 'Ujjain, MP',
      qtyMt: '45.00',
      rate: '₹9,850',
      moisture: '9.8%',
      status: 'Pending',
      side: 'Buy',
    },
  ];

  ngOnInit(): void {
    this.setTheme('sakai-agri');
    this.refreshAll();
  }

  setTheme(theme: ThemeId): void {
    this.activeTheme.set(theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  selectNav(id: string): void {
    this.activeNav.set(id);
    this.sidebarOpen.set(false);
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  refreshAll(): void {
    this.checkHealth();
    this.loadItems();
  }

  checkHealth(): void {
    this.healthLoading.set(true);
    this.healthError.set(null);

    this.apiService.checkHealth().subscribe({
      next: (res) => {
        this.health.set(res);
        this.healthLoading.set(false);
      },
      error: () => {
        this.health.set(null);
        this.healthError.set(
          'Backend offline at http://localhost:3000/api',
        );
        this.healthLoading.set(false);
      },
    });
  }

  loadItems(): void {
    this.itemsLoading.set(true);
    this.itemsError.set(null);

    this.apiService.getItems().subscribe({
      next: (data) => {
        this.items.set(data);
        this.itemsLoading.set(false);
      },
      error: () => {
        this.items.set([]);
        this.itemsError.set(
          'Could not load live PostgreSQL records. Start ocgc_backend to test CRUD.',
        );
        this.itemsLoading.set(false);
      },
    });
  }

  addItem(): void {
    const trimmedTitle = this.title.trim();
    if (!trimmedTitle || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.itemsError.set(null);

    this.apiService
      .createItem({
        title: trimmedTitle,
        description: this.description.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.items.update((list) => [created, ...list]);
          this.title = '';
          this.description = '';
          this.submitting.set(false);
        },
        error: () => {
          this.itemsError.set('Failed to save item to PostgreSQL.');
          this.submitting.set(false);
        },
      });
  }

  deleteItem(id: string): void {
    this.itemsError.set(null);

    this.apiService.deleteItem(id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((item) => item.id !== id));
      },
      error: () => {
        this.itemsError.set('Failed to delete item.');
      },
    });
  }
}
