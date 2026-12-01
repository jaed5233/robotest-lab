import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Zap } from 'lucide-react';
import { COMPONENT_TYPES } from '../engine/boards';

export default function CircuitBuilder({
  selectedPinFromBoard,
  placedComponents,
  onAddComponent,
  onRemoveComponent,
  onToggleProp,
  onAutoWire,
  onClearAll,
}) {
  const [type, setType] = useState('LED');
  const [pin, setPin] = useState('13');
  const [echoPin, setEchoPin] = useState('8');
  const [hasResistor, setHasResistor] = useState(true);
  const [hasGnd, setHasGnd] = useState(true);
  const [powerVoltage, setPowerVoltage] = useState('5V');
  const [pullMode, setPullMode] = useState('INPUT_PULLUP');

  useEffect(() => {
    if (selectedPinFromBoard) {
      setPin(selectedPinFromBoard);
    }
  }, [selectedPinFromBoard]);

  const handleSelectType = (nextType) => {
    setType(nextType);
    const meta = COMPONENT_TYPES.find((c) => c.type === nextType);
    if (meta && !selectedPinFromBoard) setPin(meta.defaultPin);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddComponent({
      type,
      pin,
      echoPin,
      hasResistor,
      hasGnd,
      powerVoltage,
      pullMode,
    });
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
          ভার্চুয়াল সার্কিট বিল্ডার
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAutoWire}
            className="inline-flex items-center gap-1.5 bg-purple-700 hover:bg-purple-600 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg transition cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            অটো সার্কিট
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-2.5 py-1.5 rounded-lg transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            সব মুছুন
          </button>
        </div>
      </div>

      {/* Component Type Pills */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {COMPONENT_TYPES.map((item) => {
          const active = type === item.type;
          return (
            <button
              key={item.type}
              type="button"
              onClick={() => handleSelectType(item.type)}
              className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition cursor-pointer ${
                active
                  ? 'bg-purple-900/60 border-amber-400 text-white shadow-sm'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
              title={item.note}
            >
              <span className="text-base leading-none mb-1">{item.icon}</span>
              <span className="text-[11px] font-medium leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5 flex flex-wrap items-end gap-2.5 text-xs"
      >
        <div className="w-24">
          <label className="block text-slate-400 mb-1">
            {type === 'Ultrasonic HC-SR04' ? 'Trig পিন' : 'পিন'}
          </label>
          <input
            type="text"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="13 বা A0"
            className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-white font-mono focus:outline-none focus:border-amber-400"
          />
        </div>

        {type === 'Ultrasonic HC-SR04' && (
          <div className="w-24">
            <label className="block text-slate-400 mb-1">Echo পিন</label>
            <input
              type="text"
              value={echoPin}
              onChange={(e) => setEchoPin(e.target.value)}
              placeholder="8"
              className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-white font-mono focus:outline-none focus:border-amber-400"
            />
          </div>
        )}

        {(type === 'Ultrasonic HC-SR04' || type === 'Servo Motor') && (
          <div className="w-24">
            <label className="block text-slate-400 mb-1">পাওয়ার</label>
            <select
              value={powerVoltage}
              onChange={(e) => setPowerVoltage(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-white focus:outline-none focus:border-amber-400"
            >
              <option value="5V">5V</option>
              <option value="3.3V">3.3V</option>
            </select>
          </div>
        )}

        {type === 'Push Button' && (
          <div className="w-32">
            <label className="block text-slate-400 mb-1">Pull মোড</label>
            <select
              value={pullMode}
              onChange={(e) => setPullMode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-white focus:outline-none focus:border-amber-400"
            >
              <option value="INPUT_PULLUP">Pull-up</option>
              <option value="PULLDOWN">Pull-down</option>
              <option value="NONE">নেই</option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-3 pb-1.5">
          {type === 'LED' && (
            <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hasResistor}
                onChange={(e) => setHasResistor(e.target.checked)}
                className="accent-amber-400"
              />
              <span>220Ω রেজিস্টর</span>
            </label>
          )}
          <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={hasGnd}
              onChange={(e) => setHasGnd(e.target.checked)}
              className="accent-amber-400"
            />
            <span>GND</span>
          </label>
        </div>

        <button
          type="submit"
          className="ml-auto inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          যোগ করুন
        </button>
      </form>

      {/* Placed Component Chips with Quick Safety Toggles */}
      <div className="flex flex-wrap gap-2">
        {placedComponents.length === 0 ? (
          <div className="w-full text-center text-xs text-slate-500 py-2 border border-dashed border-slate-800 rounded-lg">
            কোনো কম্পোনেন্ট সংযুক্ত নেই — উপরের প্যানেল থেকে যোগ করুন বা <strong>অটো সার্কিট</strong> চাপুন।
          </div>
        ) : (
          placedComponents.map((comp) => {
            const meta = COMPONENT_TYPES.find((c) => c.type === comp.type);
            return (
              <div
                key={comp.id}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs flex flex-col gap-1.5 min-w-[175px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-100">
                    {meta?.icon} {comp.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveComponent(comp.id)}
                    className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    title="সরান"
                  >
                    ✕
                  </button>
                </div>
                <div className="text-[11px] font-mono text-amber-300">
                  {comp.type === 'Ultrasonic HC-SR04'
                    ? `Trig: ${comp.pinLabel}, Echo: ${comp.echoPinLabel}`
                    : `পিন: ${comp.pinLabel}`}
                </div>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleProp(comp.id, 'hasGnd')}
                    className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer ${
                      comp.hasGnd
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                        : 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                    }`}
                  >
                    {comp.hasGnd ? 'GND ✓' : 'GND ✗'}
                  </button>

                  {comp.type === 'LED' && (
                    <button
                      type="button"
                      onClick={() => onToggleProp(comp.id, 'hasResistor')}
                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer ${
                        comp.hasResistor
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                          : 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                      }`}
                    >
                      {comp.hasResistor ? '220Ω ✓' : 'রেজিস্টর নেই'}
                    </button>
                  )}

                  {(comp.type === 'Ultrasonic HC-SR04' || comp.type === 'Servo Motor') && (
                    <button
                      type="button"
                      onClick={() => onToggleProp(comp.id, 'powerVoltage')}
                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer ${
                        comp.powerVoltage === '5V'
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                          : 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                      }`}
                    >
                      {comp.powerVoltage}
                    </button>
                  )}

                  {comp.type === 'Push Button' && (
                    <button
                      type="button"
                      onClick={() => onToggleProp(comp.id, 'pullMode')}
                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer ${
                        comp.pullMode !== 'NONE'
                          ? 'bg-purple-950/80 text-purple-200 border-purple-700/60'
                          : 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                      }`}
                    >
                      {comp.pullMode === 'NONE' ? 'Pull নেই' : comp.pullMode}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
