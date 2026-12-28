import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useLabData } from '../../context/LabDataContext';
import { useAuth } from '../../context/AuthContext';
import Modal from '../common/Modal';
import { Search, QrCode, Plus } from 'lucide-react';

export default function InventoryPage() {
  const { inventory, checkoutItem, addInventoryItem } = useLabData();
  const { user, role } = useAuth();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [qrModalItem, setQrModalItem] = useState(null);
  const [checkoutModalItem, setCheckoutModalItem] = useState(null);
  const [borrowDays, setBorrowDays] = useState(7);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Microcontroller');
  const [totalQty, setTotalQty] = useState(10);
  const [location, setLocation] = useState('Cabinet A');
  const [specs, setSpecs] = useState('');

  const categories = [
    'All',
    'Microcontroller',
    'SBC & Embedded',
    'Test & Measurement',
    'IoT & Sensors',
    'Networking',
    'Lab Tools',
  ];

  const filteredItems = inventory.filter((item) => {
    const matchesSearch =
      (item.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.sku || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.location || '').toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!checkoutModalItem) return;

    checkoutItem({
      itemId: checkoutModalItem.id,
      studentId: user?.studentId || 'CSE-2022-042',
      studentName: user?.name || 'Member',
      days: Number(borrowDays) || 7,
    });

    setCheckoutModalItem(null);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    addInventoryItem({
      name,
      category,
      totalQty: Number(totalQty),
      location,
      specs,
    });

    setAddModalOpen(false);
    setName('');
    setSpecs('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111827] tracking-tight">
            Hardware Assets
          </h2>
          <p className="text-sm text-[#6B7280]">
            Browse laboratory kits, microcontrollers, and measurement gear
          </p>
        </div>

        {(role === 'staff' || role === 'admin') && (
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-sm flex items-center space-x-1.5 transition-colors shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Asset</span>
          </button>
        )}
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-4 top-3" />
          <input
            type="text"
            placeholder="Search by item name, SKU, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332]"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-white text-[#6B7280] hover:text-[#111827] border border-[#E2E8E5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card hover:shadow-card-hover p-5 flex flex-col justify-between transition-all duration-200"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <span className="px-2.5 py-1 rounded-full bg-[#F6F8F7] text-[#6B7280] border border-[#E2E8E5] text-xs font-semibold">
                  {item.category}
                </span>
                <button
                  onClick={() => setQrModalItem(item)}
                  className="p-1.5 rounded-full text-[#6B7280] hover:text-[#1B4332] hover:bg-[#eef5f0] transition-colors"
                  title="View QR"
                >
                  <QrCode className="w-4 h-4 text-[#1B4332]" />
                </button>
              </div>

              <h3 className="text-base font-bold text-[#111827]">{item.name}</h3>
              <p className="font-mono text-xs text-[#1B4332] font-semibold mt-0.5">{item.sku}</p>
              <p className="text-xs text-[#6B7280] mt-2 line-clamp-2 leading-relaxed">
                {item.specs}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E8E5] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B7280]">Available</span>
                <span
                  className={`font-mono font-bold ${
                    item.availableQty > 5
                      ? 'text-[#40916C]'
                      : item.availableQty > 0
                      ? 'text-amber-700'
                      : 'text-rose-600'
                  }`}
                >
                  {item.availableQty} / {item.totalQty}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#6B7280] font-mono truncate">
                  {item.location}
                </span>

                <button
                  onClick={() => setCheckoutModalItem(item)}
                  disabled={item.availableQty <= 0}
                  className="px-4 py-1.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold transition-colors disabled:opacity-40"
                >
                  Borrow
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Borrow Modal */}
      <Modal
        isOpen={!!checkoutModalItem}
        onClose={() => setCheckoutModalItem(null)}
        title={`Borrow — ${checkoutModalItem?.name}`}
        maxWidth="max-w-md"
      >
        {checkoutModalItem && (
          <form onSubmit={handleCheckoutSubmit} className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5] space-y-1">
              <p className="font-mono text-xs font-bold text-[#1B4332]">{checkoutModalItem.sku}</p>
              <h4 className="text-base font-bold text-[#111827]">{checkoutModalItem.name}</h4>
              <p className="text-xs text-[#6B7280]">{checkoutModalItem.specs}</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Borrower
              </label>
              <div className="px-4 py-2.5 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] text-sm text-[#111827]">
                {user?.name}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Loan Period
              </label>
              <select
                value={borrowDays}
                onChange={(e) => setBorrowDays(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              >
                <option value={3}>3 Days</option>
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
              </select>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold"
              >
                Confirm Borrow
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* QR Modal */}
      <Modal
        isOpen={!!qrModalItem}
        onClose={() => setQrModalItem(null)}
        title={`Asset QR — ${qrModalItem?.name}`}
        maxWidth="max-w-xs"
      >
        {qrModalItem && (
          <div className="flex flex-col items-center justify-center p-4 text-center space-y-4">
            <div className="p-4 bg-white rounded-2xl border border-[#E2E8E5] shadow-sm">
              <QRCodeSVG
                value={`SYNAPSE-ASSET:${qrModalItem.sku}:${qrModalItem.id}`}
                size={180}
                level="H"
                includeMargin={false}
              />
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-[#1B4332]">{qrModalItem.sku}</p>
              <p className="text-base font-bold text-[#111827]">{qrModalItem.name}</p>
              <p className="text-xs text-[#6B7280] mt-1">{qrModalItem.location}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Inventory Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register Hardware Asset"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Equipment Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Raspberry Pi Zero 2 W"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              >
                {categories
                  .filter((c) => c !== 'All')
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={totalQty}
                onChange={(e) => setTotalQty(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Bin Location
            </label>
            <input
              type="text"
              placeholder="e.g. Cabinet B - Shelf 1"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Specifications
            </label>
            <input
              type="text"
              placeholder="e.g. 1GHz Quad-Core, 512MB RAM"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold"
            >
              Add to Catalog
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
