import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { Play, Square, CheckCheck, Cpu, BookOpen, RotateCcw, Download, FlaskConical, Code2, BookMarked, Shield, LogOut, LogIn, LayoutDashboard, Gauge, FolderKanban, Globe, Usb } from 'lucide-react';
import { BOARD_SPECS, resolvePinToken } from './engine/boards';
import { EXAMPLES } from './engine/examples';
import { buildAutoCircuitFromCode, validateProject } from './engine/checker';
import { ArduinoSimulator } from './engine/simulator';
import ArduinoBoardSVG from './components/ArduinoBoardSVG';
import CircuitBuilder from './components/CircuitBuilder';
import SimulatorStage from './components/SimulatorStage';
import ReportAndChecks from './components/ReportAndChecks';
import ComponentGuidePanel from './components/ComponentGuidePanel';
import ComponentPalette, { PALETTE_COMPONENTS } from './components/workbench/ComponentPalette';
import CircuitWorkspace from './components/workbench/CircuitWorkspace';
import { solveWorkbenchCircuit } from './engine/netlist';
import { READY_PROJECTS } from './engine/readyProjects';
import AdminPanelModal, { DEFAULT_ADMIN_CONFIG } from './components/AdminPanelModal';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
const LibraryManagerModal = lazy(() => import('./components/LibraryManagerModal'));
const ICTesterModal = lazy(() => import('./components/ICTesterModal'));
const MultimeterModal = lazy(() => import('./components/MultimeterModal'));
const MyProjectsModal = lazy(() => import('./components/MyProjectsModal'));
const HardwareSerialModal = lazy(() => import('./components/HardwareSerialModal'));

function decodeSharedProject(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const pct = Array.from(bin).map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  return JSON.parse(decodeURIComponent(pct));
}
import { BUILTIN_LIBRARIES, extractIncludesFromCode, resolveLibraryOnline } from './engine/libraries';
import {
  isFirebaseConfigured,
  subscribeFirebaseAuth,
  firebaseSignOut,
  saveUserSettingsToCloud,
  loadAdminConfigFromCloud,
  saveAdminConfigToCloud,
  startPresenceHeartbeat,
  subscribeRealtimeUserStats,
} from './engine/firebase';

export default function App() {
  const [board, setBoard] = useState(() => localStorage.getItem('rtl_board') || 'uno');
  const [selectedExample, setSelectedExample] = useState('LED Blink');
  const [code, setCode] = useState(() => localStorage.getItem('rtl_code') || EXAMPLES['LED Blink'].code);
  const [placedComponents, setPlacedComponents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rtl_circuit')) || buildAutoCircuitFromCode(EXAMPLES['LED Blink'].code, 'uno'); }
    catch { return buildAutoCircuitFromCode(EXAMPLES['LED Blink'].code, 'uno'); }
  });
  const [selectedPinFromBoard, setSelectedPinFromBoard] = useState('');
  const [activeTab, setActiveTab] = useState('checks');
  const [mainMode, setMainMode] = useState('dashboard'); // 'dashboard' | 'workbench' | 'code'
  const [libModalOpen, setLibModalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [icTesterOpen, setIcTesterOpen] = useState(false);
  const [multimeterOpen, setMultimeterOpen] = useState(false);
  const [myProjectsOpen, setMyProjectsOpen] = useState(false);
  const [hardwareOpen, setHardwareOpen] = useState(false);
  const [lang, setLang] = useState(() => localStorage.getItem('rtl_lang') || 'bn');
  const [savedProjects, setSavedProjects] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('rtl_saved_projects'));
      return Array.isArray(s) ? s : [];
    } catch {
      return [];
    }
  });
  const [showLoginView, setShowLoginView] = useState(false);
  const [guestSeconds, setGuestSeconds] = useState(() => Number(sessionStorage.getItem('rtl_guest_sec') || 0));
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [liteMode, setLiteMode] = useState(false);
  const [breadboardLinks, setBreadboardLinks] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rtl_user')) || null; }
    catch { return null; }
  });
  const [realtimeStats, setRealtimeStats] = useState({ totalUsers: 0, onlineNow: 1, usersList: [] });
  const [adminConfig, setAdminConfig] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rtl_admin_config'));
      return saved
        ? {
            ...DEFAULT_ADMIN_CONFIG,
            ...saved,
            features: { ...DEFAULT_ADMIN_CONFIG.features, ...(saved.features || {}) },
            enabledBoards: { ...DEFAULT_ADMIN_CONFIG.enabledBoards, ...(saved.enabledBoards || {}) },
          }
        : DEFAULT_ADMIN_CONFIG;
    } catch {
      return DEFAULT_ADMIN_CONFIG;
    }
  });
  const [autoInstallLibs, setAutoInstallLibs] = useState(() => localStorage.getItem('rtl_auto_libs') !== 'false');
  const [installedLibs, setInstalledLibs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rtl_installed_libs'));
      return Array.isArray(saved) && saved.length > 0
        ? saved
        : BUILTIN_LIBRARIES.slice(0, 3);
    } catch {
      return BUILTIN_LIBRARIES.slice(0, 3);
    }
  });

  // ── Workbench canvas state (auto-load minimum starter Ready Project if empty) ──
  const canvasIdRef = useRef(1000);
  const initialStarterRef = useRef(null);
  if (!initialStarterRef.current) {
    initialStarterRef.current = READY_PROJECTS[0].buildCircuit(() => canvasIdRef.current++);
  }

  const [canvasComponents, setCanvasComponents] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rtl_wb_components'));
      return Array.isArray(saved) && saved.length > 0 ? saved : initialStarterRef.current.components;
    } catch {
      return initialStarterRef.current.components;
    }
  });
  const [wires, setWires] = useState(() => {
    try {
      const savedComp = JSON.parse(localStorage.getItem('rtl_wb_components'));
      const savedWires = JSON.parse(localStorage.getItem('rtl_wb_wires'));
      return Array.isArray(savedComp) && savedComp.length > 0 && Array.isArray(savedWires)
        ? savedWires
        : initialStarterRef.current.wires;
    } catch {
      return initialStarterRef.current.wires;
    }
  });

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const pushHistory = () => {
    setUndoStack((prev) => [...prev.slice(-24), { components: canvasComponents, wires }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevSnap = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r.slice(-24), { components: canvasComponents, wires }]);
    setUndoStack((u) => u.slice(0, -1));
    setCanvasComponents(prevSnap.components);
    setWires(prevSnap.wires);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u.slice(-24), { components: canvasComponents, wires }]);
    setRedoStack((r) => r.slice(0, -1));
    setCanvasComponents(nextSnap.components);
    setWires(nextSnap.wires);
  };

  const handleWiresChangeWithHistory = (nextWires) => {
    pushHistory();
    setWires(nextWires);
  };

  const handleCanvasDrop = (comp, x, y) => {
    pushHistory();
    setCanvasComponents((prev) => [
      ...prev,
      { ...comp, id: canvasIdRef.current++, x, y, rotation: 0, props: { ...(comp.defaultProps || {}) } },
    ]);
  };
  const handleQuickAdd = (comp) => {
    const offset = (canvasComponents.length % 6) * 28;
    handleCanvasDrop(comp, 520 + offset, 120 + offset);
  };
  const handleCanvasMove = (id, x, y) => {
    setCanvasComponents((prev) => prev.map((c) => (c.id === id ? { ...c, x, y } : c)));
  };
  const handleCanvasMoveMany = (ids, dx, dy) => {
    const idSet = new Set(ids);
    setCanvasComponents((prev) =>
      prev.map((c) => (idSet.has(c.id) ? { ...c, x: c.x + dx, y: c.y + dy } : c))
    );
  };
  const handleCanvasRotate = (id) => {
    pushHistory();
    setCanvasComponents((prev) =>
      prev.map((c) => (c.id === id ? { ...c, rotation: ((c.rotation || 0) + 90) % 360 } : c))
    );
  };
  const handleCanvasUpdateProps = (id, patch) => {
    pushHistory();
    setCanvasComponents((prev) =>
      prev.map((c) => (c.id === id ? { ...c, props: { ...(c.props || {}), ...patch } } : c))
    );
  };
  const handleCanvasDelete = (id) => {
    pushHistory();
    setCanvasComponents((prev) => prev.filter((c) => c.id !== id));
    setWires((prev) => prev.filter((w) => !w.fromNode.startsWith(`comp-${id}-`) && !w.toNode.startsWith(`comp-${id}-`)));
  };
  const [selectedReadyId, setSelectedReadyId] = useState(READY_PROJECTS[0].id);

  // Persist language & saved projects
  useEffect(() => {
    localStorage.setItem('rtl_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('rtl_saved_projects', JSON.stringify(savedProjects));
    } catch {}
  }, [savedProjects]);

  // Auto-load shared project from ?project= URL param
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get('project');
      if (!encoded) return;
      const data = decodeSharedProject(encoded);
      if (data.b) setBoard(data.b);
      if (data.c) setCode(data.c);
      if (Array.isArray(data.p)) setCanvasComponents(data.p);
      if (Array.isArray(data.w)) setWires(data.w);
      setMainMode('workbench');
      // Clean URL without reload
      window.history.replaceState({}, '', window.location.pathname);
      setTimeout(() => showToast('🔗 শেয়ার করা প্রজেক্ট সফলভাবে লোড হয়েছে!'), 400);
    } catch {}
  }, []);

  const handleSaveUserProject = (proj) => {
    setSavedProjects((prev) => [proj, ...prev]);
    showToast(lang === 'en' ? `Saved "${proj.name}"` : `"${proj.name}" সেভ করা হয়েছে!`);
  };

  const handleLoadUserProject = (proj) => {
    if (proj.board) setBoard(proj.board);
    if (proj.code) setCode(proj.code);
    if (Array.isArray(proj.components)) setCanvasComponents(proj.components);
    if (Array.isArray(proj.wires)) setWires(proj.wires);
    setMainMode('workbench');
    showToast(lang === 'en' ? `Loaded "${proj.name || 'Project'}"` : `"${proj.name || 'প্রজেক্ট'}" লোড হয়েছে!`);
  };

  const handleDeleteUserProject = (id) => {
    setSavedProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleLoadReadyProject = (projId = selectedReadyId) => {
    const proj = visibleProjects.find((p) => p.id === projId) || READY_PROJECTS.find((p) => p.id === projId);
    if (!proj) return;
    const nextBoard = proj.board || 'uno';
    simRef.current?.stop();
    setSelectedReadyId(projId);
    setBoard(nextBoard);
    setCode(proj.code);
    if (proj.buildCircuit) {
      const { components, wires: projWires } = proj.buildCircuit(() => canvasIdRef.current++);
      setCanvasComponents(components);
      setWires(projWires);
    }
    setPlacedComponents(buildAutoCircuitFromCode(proj.code, nextBoard));
    setSerialLogs('');
    const boardName = BOARD_SPECS[nextBoard]?.name || nextBoard;
    showToast(`${proj.title} • ${boardName} ও কম্পোনেন্ট লোড হয়েছে!`);
  };

  const handleLoadStarter = () => {
    handleLoadReadyProject('led-blink');
  };
  const [serialLogs, setSerialLogs] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState(null);
  const [guideType, setGuideType] = useState('LED');
  const [simState, setSimState] = useState({
    running: false,
    digitalOut: {},
    pwmOut: {},
    buttonPressed: {},
    potValues: {},
    servoAngles: {},
    buzzerFreqs: {},
    ultrasonicCfg: {}
  });

  const simRef = useRef(null);
  const nextIdRef = useRef(100);

  if (!simRef.current) {
    simRef.current = new ArduinoSimulator({
      onStateChange: (next) => setSimState(next),
      onSerial: (text, newline) => {
        setSerialLogs((prev) => {
          const updated = prev + String(text) + (newline ? '\n' : '');
          return updated.length > 15000 ? updated.slice(-10000) : updated;
        });
      },
      onStopped: () => { }
    });
  }

  // Persist state to localStorage
  useEffect(() => { localStorage.setItem('rtl_board', board); }, [board]);
  useEffect(() => { localStorage.setItem('rtl_circuit', JSON.stringify(placedComponents)); }, [placedComponents]);
  useEffect(() => { localStorage.setItem('rtl_code', code); }, [code]);
  useEffect(() => { localStorage.setItem('rtl_wb_components', JSON.stringify(canvasComponents)); }, [canvasComponents]);
  useEffect(() => { localStorage.setItem('rtl_wb_wires', JSON.stringify(wires)); }, [wires]);
  useEffect(() => { localStorage.setItem('rtl_installed_libs', JSON.stringify(installedLibs)); }, [installedLibs]);
  useEffect(() => { localStorage.setItem('rtl_auto_libs', String(autoInstallLibs)); }, [autoInstallLibs]);
  useEffect(() => { localStorage.setItem('rtl_admin_config', JSON.stringify(adminConfig)); }, [adminConfig]);

  // ── Firebase Cloud Auth & Settings Sync ──
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    loadAdminConfigFromCloud().then((cloudCfg) => {
      if (cloudCfg) {
        setAdminConfig((prev) => ({
          ...prev,
          ...cloudCfg,
          features: { ...prev.features, ...(cloudCfg.features || {}) },
          enabledBoards: { ...prev.enabledBoards, ...(cloudCfg.enabledBoards || {}) },
        }));
      }
    });
    const unsub = subscribeFirebaseAuth((fbUser) => {
      if (fbUser) {
        setCurrentUser(fbUser);
        setShowLoginView(false);
        setShowLimitModal(false);
        setLiteMode(false);
        sessionStorage.removeItem('rtl_guest_sec');
        if (fbUser.savedSettings) {
          const s = fbUser.savedSettings;
          if (s.board) setBoard(s.board);
          if (typeof s.code === 'string') setCode(s.code);
          if (Array.isArray(s.canvasComponents) && s.canvasComponents.length > 0) {
            setCanvasComponents(s.canvasComponents);
          }
          if (Array.isArray(s.wires)) setWires(s.wires);
          if (Array.isArray(s.installedLibs) && s.installedLibs.length > 0) {
            setInstalledLibs(s.installedLibs);
          }
        }
      } else {
        setCurrentUser((prev) => (prev?.role === 'guest' ? prev : null));
      }
    });
    return () => unsub();
  }, []);

  // Debounced save of logged-in user's settings to Firestore
  useEffect(() => {
    if (!currentUser?.uid) return;
    const timer = setTimeout(() => {
      saveUserSettingsToCloud(currentUser.uid, {
        board,
        code,
        canvasComponents,
        wires,
        installedLibs,
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [currentUser?.uid, board, code, canvasComponents, wires, installedLibs]);

  // Real-time presence heartbeat for live online user counter
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    return startPresenceHeartbeat(currentUser);
  }, [currentUser?.uid, currentUser?.name, currentUser?.role]);

  // Real-time Admin stats listener (Total Users + Live Online Now)
  useEffect(() => {
    if (!isFirebaseConfigured() || currentUser?.role !== 'admin') return;
    return subscribeRealtimeUserStats(setRealtimeStats);
  }, [currentUser?.role]);

  // 10-Minute Free Guest Timer -> Prompts Login or activates Lite Learning Mode
  const guestLimitSec = (adminConfig.guestLimitMinutes ?? 10) * 60;
  useEffect(() => {
    if (currentUser?.uid || guestLimitSec <= 0) {
      setShowLimitModal(false);
      setLiteMode(false);
      return;
    }
    const interval = setInterval(() => {
      setGuestSeconds((prev) => {
        const next = prev + 1;
        sessionStorage.setItem('rtl_guest_sec', String(next));
        if (next === guestLimitSec) {
          setShowLimitModal(true);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentUser?.uid, guestLimitSec]);

  useEffect(() => {
    if (!currentUser?.uid && guestLimitSec > 0 && guestSeconds >= guestLimitSec && !liteMode) {
      setShowLimitModal(true);
    }
  }, [currentUser?.uid, guestLimitSec, guestSeconds, liteMode]);

  const visibleProjects = useMemo(() => {
    const base = READY_PROJECTS.filter((p) => !(adminConfig.disabledProjects || []).includes(p.id));
    return [...base, ...(adminConfig.customProjects || [])];
  }, [adminConfig.disabledProjects, adminConfig.customProjects]);

  // Auto-resolve & install libraries from #include <...> as user codes
  useEffect(() => {
    if (!autoInstallLibs) return;
    const headers = extractIncludesFromCode(code);
    const missing = headers.filter(
      (h) => !installedLibs.some((l) => l.header.toLowerCase() === h.toLowerCase())
    );
    if (missing.length === 0) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      for (const h of missing) {
        const resolved = await resolveLibraryOnline(h);
        if (cancelled) return;
        setInstalledLibs((prev) => {
          if (prev.some((l) => l.header.toLowerCase() === resolved.header.toLowerCase())) return prev;
          showToast(`📦 অনলাইন থেকে লাইব্রেরি যুক্ত হয়েছে: <${resolved.header}>`);
          return [...prev, resolved];
        });
      }
    }, 550);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code, autoInstallLibs, installedLibs]);

  const handleInsertInclude = (header) => {
    const line = `#include <${header}>`;
    if (!code.includes(line)) {
      setCode((prev) => `${line}\n${prev}`);
    }
    showToast(`#include <${header}> কোডে যুক্ত হয়েছে`);
  };

  const handleInstallLib = (lib, insertInclude = false) => {
    setInstalledLibs((prev) =>
      prev.some((l) => l.header.toLowerCase() === lib.header.toLowerCase())
        ? prev
        : [...prev, lib]
    );
    if (insertInclude) handleInsertInclude(lib.header);
    else showToast(`📦 লাইব্রেরি ইনস্টল হয়েছে: ${lib.name}`);
  };

  const handleRemoveLib = (header) => {
    setInstalledLibs((prev) => prev.filter((l) => l.header.toLowerCase() !== header.toLowerCase()));
  };

  const workbenchNetlist = useMemo(
    () => solveWorkbenchCircuit(canvasComponents, wires, board, breadboardLinks),
    [canvasComponents, wires, board, breadboardLinks]
  );

  const activeComponents =
    mainMode === 'workbench' && workbenchNetlist.resolvedList.length > 0
      ? workbenchNetlist.resolvedList
      : placedComponents;

  useEffect(() => {
    simRef.current?.setContext({ board, placedComponents: activeComponents });
  }, [board, activeComponents]);

  useEffect(() => {
    return () => {
      simRef.current?.stop();
    };
  }, []);

  const validation = useMemo(
    () => validateProject(code, board, activeComponents),
    [code, board, activeComponents]
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const EXAMPLE_TO_READY = {
    'LED Blink': 'led-blink',
    'Button + LED': 'button-led',
    'Ultrasonic Sensor': 'ultrasonic-radar',
    'Servo Motor': 'servo-sweep',
    'Traffic Light': 'traffic-light',
  };

  const handleLoadExample = (name = selectedExample) => {
    setSelectedExample(name);
    const readyId = EXAMPLE_TO_READY[name];
    if (readyId) {
      handleLoadReadyProject(readyId);
      setActiveTab('checks');
      return;
    }
    const ex = EXAMPLES[name];
    if (!ex) return;
    simRef.current?.stop();
    setCode(ex.code);
    setPlacedComponents(buildAutoCircuitFromCode(ex.code, board));
    setSerialLogs('');
    setActiveTab('checks');
  };

  const handleBoardChange = (nextBoard) => {
    simRef.current?.stop();
    setBoard(nextBoard);
  };

  const handleRun = () => {
    if (liteMode && !currentUser?.uid) {
      showToast('Lite Mode-এ সিমুলেশন লক আছে — সব ফিচার আনলক করতে Login করুন');
      setShowLimitModal(true);
      return;
    }
    if (validation.hasFatalSyntax) {
      simRef.current?.stop();
      setActiveTab('checks');
      showToast('সিনট্যাক্স বা setup()/loop() ত্রুটি ঠিক করুন');
      return;
    }
    setSerialLogs('');
    if (/\bSerial\s*\.\s*print/.test(code)) {
      setActiveTab('serial');
    }
    simRef.current?.start(code, board, activeComponents);
  };

  const handleStop = () => {
    simRef.current?.stop();
  };

  const handleClear = () => {
    simRef.current?.stop();
    setCode('');
    setSerialLogs('');
  };

  const handleGuideAction = (action, value) => {
    if (action === 'selectType') setGuideType(value);
  };

  const handleAddComponent = (cfg) => {
    const resolved = resolvePinToken(cfg.pin, board);
    if (!resolved) {
      showToast('সঠিক পিন নম্বর লিখুন (যেমন: 13 বা A0)');
      return;
    }
    let echoResolved = null;
    if (cfg.type === 'Ultrasonic HC-SR04') {
      echoResolved = resolvePinToken(cfg.echoPin, board);
      if (!echoResolved) {
        showToast('Ultrasonic-এর জন্য সঠিক Echo পিন দিন');
        return;
      }
    }
    const newItem = {
      id: nextIdRef.current++,
      type: cfg.type,
      pin: resolved.num,
      pinLabel: resolved.label,
      echoPin: echoResolved ? echoResolved.num : null,
      echoPinLabel: echoResolved ? echoResolved.label : null,
      hasResistor: cfg.type === 'LED' ? Boolean(cfg.hasResistor) : true,
      hasGnd: Boolean(cfg.hasGnd),
      powerVoltage: cfg.powerVoltage || '5V',
      pullMode: cfg.pullMode || 'INPUT_PULLUP'
    };
    setPlacedComponents((prev) => [...prev, newItem]);
    setGuideType(cfg.type); // sync guide panel to newly added component
  };

  const handleRemoveComponent = (id) => {
    setPlacedComponents((prev) => prev.filter((c) => c.id !== id));
  };

  const handleToggleProp = (id, prop) => {
    setPlacedComponents((prev) =>
      prev.map((comp) => {
        if (comp.id !== id) return comp;
        if (prop === 'hasGnd') return { ...comp, hasGnd: !comp.hasGnd };
        if (prop === 'hasResistor') return { ...comp, hasResistor: !comp.hasResistor };
        if (prop === 'powerVoltage') {
          return { ...comp, powerVoltage: comp.powerVoltage === '5V' ? '3.3V' : '5V' };
        }
        if (prop === 'pullMode') {
          const modes = ['INPUT_PULLUP', 'PULLDOWN', 'NONE'];
          return { ...comp, pullMode: modes[(modes.indexOf(comp.pullMode) + 1) % modes.length] };
        }
        return comp;
      })
    );
  };

  const handleAutoWire = () => {
    const wired = buildAutoCircuitFromCode(code, board);
    setPlacedComponents(wired);
    if (wired.length === 0) {
      showToast('কোডে কোনো পিন খুঁজে পাওয়া যায়নি');
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    simRef.current?.setSoundEnabled(next);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setShowLoginView(false);
    localStorage.setItem('rtl_user', JSON.stringify(user));
    showToast(`স্বাগতম, ${user.name}!`);
  };

  const handleLogout = async () => {
    simRef.current?.stop();
    await firebaseSignOut();
    setCurrentUser(null);
    localStorage.removeItem('rtl_user');
  };

  const customBoardSpec = useMemo(
    () => (adminConfig.customBoards || []).find((b) => b.id === board) || null,
    [adminConfig.customBoards, board]
  );

  const boardSpec = customBoardSpec || BOARD_SPECS[board] || BOARD_SPECS.uno;

  if (showLoginView || (adminConfig.features.requireLogin && !currentUser)) {
    return (
      <LoginPage
        siteTitle={adminConfig.siteTitle}
        siteSubtitle={adminConfig.siteSubtitle}
        allowGuest={adminConfig.features.allowGuest}
        onGuestLogin={handleLoginSuccess}
        onBack={showLoginView && !adminConfig.features.requireLogin ? () => setShowLoginView(false) : null}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Sticky Studio Top Bar (Mobile Optimized) */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-purple-950/95 via-purple-900/95 to-slate-900/95 backdrop-blur-md border-b border-purple-700/50 px-2.5 py-2 md:px-4 md:py-2.5 shadow-lg">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2 md:gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-amber-400 text-slate-950 font-black text-sm md:text-base flex items-center justify-center shadow-md shadow-amber-400/20 shrink-0">
              RT
            </div>
            <div>
              <h1 className="text-sm md:text-lg font-bold tracking-tight text-white leading-tight">
                {adminConfig.siteTitle}
              </h1>
              <p className="hidden sm:block text-[11px] text-purple-200">
                {adminConfig.siteSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Board Selector */}
            <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1 text-xs">
              <Cpu className="w-3.5 h-3.5 text-amber-300" />
              <select
                value={board}
                onChange={(e) => handleBoardChange(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer"
                aria-label="বোর্ড নির্বাচন"
              >
                {adminConfig.enabledBoards.uno && <option value="uno" className="bg-slate-900">Arduino Uno (5V)</option>}
                {adminConfig.enabledBoards.nano && <option value="nano" className="bg-slate-900">Arduino Nano (5V)</option>}
                {adminConfig.enabledBoards.mega && <option value="mega" className="bg-slate-900">Arduino Mega (5V)</option>}
                {adminConfig.enabledBoards.esp32 && <option value="esp32" className="bg-slate-900">ESP32 DevKit (3.3V)</option>}
                {(adminConfig.customBoards || []).map((cb) => (
                  <option key={cb.id} value={cb.id} className="bg-slate-900">
                    ★ {cb.name} ({cb.voltage})
                  </option>
                ))}
              </select>
            </div>

            {/* Ready Projects Loader */}
            {adminConfig.features.showReadyProjects && (
              <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-700 rounded-lg pl-2.5 pr-1 py-1 text-xs">
                <BookOpen className="w-3.5 h-3.5 text-purple-300" />
                <select
                  value={selectedReadyId}
                  onChange={(e) => handleLoadReadyProject(e.target.value)}
                  className="bg-transparent text-white focus:outline-none cursor-pointer max-w-[140px] sm:max-w-[240px]"
                  aria-label="প্রজেক্ট নির্বাচন"
                >
                  {visibleProjects.map((proj) => (
                    <option key={proj.id} value={proj.id} className="bg-slate-900">
                      {proj.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleLoadReadyProject(selectedReadyId)}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold px-2 py-0.5 rounded transition cursor-pointer"
                >
                  লোড
                </button>
              </div>
            )}

            {/* Run / Stop / Check / Libraries / Admin */}
            <div className="flex items-center gap-1.5">
              {adminConfig.features.showLibraries && (
                <button
                  type="button"
                  onClick={() => setLibModalOpen(true)}
                  className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer"
                  title="অনলাইন লাইব্রেরি যুক্ত করুন"
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Libraries ({installedLibs.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIcTesterOpen(true)}
                className="inline-flex items-center gap-1 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-cyan-600/50 transition cursor-pointer"
                title="ডিজিটাল ও অ্যানালগ IC টেস্টার"
              >
                <Cpu className="w-3.5 h-3.5 text-cyan-300" />
                <span className="hidden xl:inline">IC Tester</span>
              </button>

              <button
                type="button"
                onClick={() => setMultimeterOpen(true)}
                className="inline-flex items-center gap-1 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-emerald-600/50 transition cursor-pointer"
                title="Virtual Multimeter & Mini Oscilloscope"
              >
                <Gauge className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden xl:inline">Multimeter</span>
              </button>

              <button
                type="button"
                onClick={() => setHardwareOpen(true)}
                className="inline-flex items-center gap-1 bg-purple-950/80 hover:bg-purple-900 text-purple-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-purple-500/50 transition cursor-pointer"
                title={lang === 'en' ? 'Test real Arduino hardware (Web Serial)' : 'আসল Arduino হার্ডওয়্যার টেস্ট (Web Serial)'}
              >
                <Usb className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden xl:inline">{lang === 'en' ? 'Hardware' : 'হার্ডওয়্যার'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMyProjectsOpen(true)}
                className="inline-flex items-center gap-1 bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-amber-500/40 transition cursor-pointer"
                title={lang === 'en' ? 'My Saved Projects & Share' : 'আমার সেভ করা প্রজেক্ট ও শেয়ার'}
              >
                <FolderKanban className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden xl:inline">{lang === 'en' ? `Projects (${savedProjects.length})` : `প্রজেক্ট (${savedProjects.length})`}</span>
              </button>

              <button
                type="button"
                onClick={() => setLang((l) => (l === 'bn' ? 'en' : 'bn'))}
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold px-2 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer"
                title="Switch Language (Bangla / English)"
              >
                <Globe className="w-3.5 h-3.5 text-sky-400" />
                {lang === 'bn' ? 'BN' : 'EN'}
              </button>

              {adminConfig.features.showReports && (
                <button
                  type="button"
                  onClick={() => setActiveTab('report')}
                  className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden xl:inline">{lang === 'en' ? `Report (${validation.score})` : `রিপোর্ট (${validation.score})`}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRun}
                disabled={simState.running}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Run &amp; Test
              </button>

              <button
                type="button"
                onClick={handleStop}
                disabled={!simState.running}
                className="inline-flex items-center gap-1 bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop
              </button>

              {adminConfig.features.showDownloadIno && (
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([code], { type: 'text/plain' });
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = 'sketch.ino';
                    a.click();
                    URL.revokeObjectURL(a.href);
                  }}
                  title="sketch.ino হিসেবে সেভ করুন"
                  className="inline-flex items-center gap-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-600 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  .ino
                </button>
              )}

              {currentUser?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => setAdminOpen(true)}
                  title="Admin Control Panel"
                  className="inline-flex items-center gap-1 bg-purple-800/80 hover:bg-purple-700 text-amber-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-purple-500/50 transition cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Admin
                </button>
              )}

              {currentUser ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  title={`লগআউট (${currentUser.name})`}
                  className="inline-flex items-center gap-1 bg-slate-800 hover:bg-rose-800 text-slate-300 hover:text-white text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="max-w-[90px] truncate">{currentUser.name}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowLoginView(true)}
                  title="লগইন / অ্যাকাউন্ট"
                  className="inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 bg-amber-400 text-slate-950 text-xs font-semibold px-3.5 py-2 rounded-lg shadow-xl">
          {toast}
        </div>
      )}

      {/* Lite Learning Mode Banner (when 10-min limit reached without login) */}
      {liteMode && !currentUser?.uid && (
        <div className="bg-amber-950/90 border-b border-amber-500/50 px-4 py-2 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            📖 <strong>Lite Learning Mode চালু আছে</strong> — ফ্রি {adminConfig.guestLimitMinutes ?? 10} মিনিট শেষ। আপনি প্রজেক্ট, কোড ও গাইড দেখতে পারবেন; সিমুলেট ও ক্লাউড সেভ আনলক করতে লগইন করুন।
          </span>
          <button
            type="button"
            onClick={() => setShowLoginView(true)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] px-3 py-1 rounded-lg cursor-pointer"
          >
            Login করে সব আনলক করুন
          </button>
        </div>
      )}

      {/* 10-Minute Login Request Modal */}
      {showLimitModal && !currentUser?.uid && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-400/60 rounded-2xl shadow-2xl max-w-md w-full p-6 flex flex-col gap-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-2xl">
              ⏱️
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                আপনি {adminConfig.guestLimitMinutes ?? 10} মিনিটের বেশি ব্যবহার করেছেন!
              </h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                আপনার সার্কিট ও কোড ক্লাউডে সেভ রাখতে এবং আনলিমিটেড সিমুলেশন চালাতে অনুগ্রহ করে ফ্রি অ্যাকাউন্টে লগইন করুন।
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowLimitModal(false);
                  setShowLoginView(true);
                }}
                className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs py-2.5 rounded-xl shadow cursor-pointer transition"
              >
                🔑 লগইন / ফ্রি অ্যাকাউন্ট তৈরি করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLimitModal(false);
                  setLiteMode(true);
                  setMainMode('dashboard');
                  showToast('📖 Lite Learning Mode চালু হয়েছে! প্রজেক্ট ও কোড গাইড দেখতে পারবেন।');
                }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium py-2.5 rounded-xl border border-slate-700 cursor-pointer transition"
              >
                📖 লগইন ছাড়াই Lite Learning Mode চালু করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mode Tabs (Mobile Scrollable) */}
      <div className="max-w-[1600px] w-full mx-auto px-3 md:px-4 pt-2 flex gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setMainMode('dashboard')}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-t-lg border-b-2 transition cursor-pointer shrink-0 ${mainMode === 'dashboard'
              ? 'border-amber-400 text-amber-300 bg-slate-900/80'
              : 'border-transparent text-slate-400 hover:text-white'
            }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          {currentUser?.role === 'admin' ? 'Admin Dashboard' : 'Dashboard'}
        </button>
        {adminConfig.features.showWorkbench && (
          <button
            type="button"
            onClick={() => setMainMode('workbench')}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-t-lg border-b-2 transition cursor-pointer shrink-0 ${mainMode === 'workbench'
                ? 'border-amber-400 text-amber-300 bg-slate-900/80'
                : 'border-transparent text-slate-400 hover:text-white'
              }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Circuit Workbench
          </button>
        )}
        {adminConfig.features.showCodeMode && (
          <button
            type="button"
            onClick={() => setMainMode('code')}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-t-lg border-b-2 transition cursor-pointer shrink-0 ${mainMode === 'code'
                ? 'border-amber-400 text-amber-300 bg-slate-900/80'
                : 'border-transparent text-slate-400 hover:text-white'
              }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Code & Simulate
          </button>
        )}
      </div>

      {/* ── ROLE-BASED DASHBOARD (Admin vs Regular User) ── */}
      {mainMode === 'dashboard' && (
        <main className="flex-1">
          {currentUser?.role === 'admin' ? (
            <AdminDashboard
              user={currentUser}
              adminConfig={adminConfig}
              visibleProjects={visibleProjects}
              installedLibs={installedLibs}
              canvasComponents={canvasComponents}
              wires={wires}
              realtimeStats={realtimeStats}
              onOpenAdminPanel={() => setAdminOpen(true)}
              onOpenLibraries={() => setLibModalOpen(true)}
              onSwitchMode={setMainMode}
              onSelectProject={handleLoadReadyProject}
              onToggleFeature={(key) => {
                const next = {
                  ...adminConfig,
                  features: { ...adminConfig.features, [key]: !adminConfig.features[key] },
                };
                setAdminConfig(next);
                if (isFirebaseConfigured()) saveAdminConfigToCloud(next);
              }}
            />
          ) : (
            <UserDashboard
              user={currentUser}
              board={board}
              visibleProjects={visibleProjects}
              installedLibs={installedLibs}
              canvasComponents={canvasComponents}
              wires={wires}
              onSwitchMode={setMainMode}
              onSelectProject={handleLoadReadyProject}
              onOpenLibraries={() => setLibModalOpen(true)}
            />
          )}
        </main>
      )}

      {/* ── WORKBENCH MODE (Full-Width Canvas + Components Dropdown) ── */}
      {mainMode === 'workbench' && adminConfig.features.showWorkbench && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto px-2.5 pb-3 md:px-4 md:pb-4 flex flex-col gap-2 md:h-[calc(100vh-120px)]">
          {/* Canvas area */}
          <div className="flex-1 flex flex-col gap-2 min-h-0">
            {/* Mini toolbar with Ready Projects + Components Dropdown */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {adminConfig.features.showReadyProjects && (
                <div className="flex items-center gap-1.5 bg-slate-900 border border-purple-700/60 rounded-lg pl-2.5 pr-1 py-1 text-xs">
                  <span className="text-amber-300 font-semibold text-[11px]">⚡ {visibleProjects.length} Ready Projects:</span>
                  <select
                    value={selectedReadyId}
                    onChange={(e) => handleLoadReadyProject(e.target.value)}
                    className="bg-transparent text-white text-[11px] focus:outline-none cursor-pointer"
                    aria-label="Ready Project নির্বাচন"
                  >
                    {visibleProjects.map((p) => (
                      <option key={p.id} value={p.id} className="bg-slate-900">
                        {p.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleLoadReadyProject(selectedReadyId)}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-[11px] px-2 py-0.5 rounded transition cursor-pointer"
                  >
                    Load
                  </button>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-slate-400">প্রয়োজনীয়:</span>
                {(visibleProjects.find((p) => p.id === selectedReadyId)?.requiredComponents || []).map((req) => (
                  <span
                    key={req}
                    className="text-[10px] bg-slate-900 border border-slate-700 text-emerald-300 px-2 py-0.5 rounded-full"
                  >
                    {req}
                  </span>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <ComponentPalette
                  onQuickAdd={handleQuickAdd}
                  disabledTools={adminConfig.disabledTools}
                  customTools={adminConfig.customTools || []}
                />
                <button
                  type="button"
                  onClick={() => {
                    setCanvasComponents([]);
                    setWires([]);
                  }}
                  className="text-[11px] text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-600 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                >
                  Clear Canvas
                </button>
              </div>
            </div>
            <CircuitWorkspace
              board={board}
              customBoardSpec={customBoardSpec}
              placedComponents={canvasComponents}
              wires={wires}
              onWiresChange={handleWiresChangeWithHistory}
              onDrop={handleCanvasDrop}
              onMove={handleCanvasMove}
              onMoveMany={handleCanvasMoveMany}
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              onRotate={handleCanvasRotate}
              onUpdateProps={handleCanvasUpdateProps}
              onDelete={handleCanvasDelete}
              onLoadStarter={handleLoadStarter}
              simState={simState}
              serialLogs={serialLogs}
              componentStatus={workbenchNetlist.componentStatus}
              onBreadboardLinksChange={setBreadboardLinks}
              onButtonPress={(pin) => simRef.current?.setButtonPressed(pin, true)}
              onButtonRelease={(pin) => simRef.current?.setButtonPressed(pin, false)}
            />
          </div>
        </main>
      )}

      {/* ── CODE & SIMULATE MODE ── */}
      {mainMode === 'code' && adminConfig.features.showCodeMode && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 md:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Code Editor & Inspector */}
          <section className="lg:col-span-5 flex flex-col gap-3">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-inner">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-950/80 border-b border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-amber-300 font-semibold">sketch.ino</span>
                  <span className="text-[11px] text-slate-500">
                    • {boardSpec.name} ({boardSpec.voltage})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>
              <div className="h-[340px] overflow-hidden">
                <CodeMirror
                  value={code}
                  height="340px"
                  theme={oneDark}
                  extensions={[cpp()]}
                  readOnly={Boolean(adminConfig.features.readOnlyCode)}
                  onChange={(val) => setCode(val)}
                  basicSetup={{
                    lineNumbers: true,
                    foldGutter: true,
                    autocompletion: true,
                    bracketMatching: true
                  }}
                />
              </div>
            </div>

            <ReportAndChecks
              activeTab={activeTab}
              onTabChange={setActiveTab}
              validation={validation}
              serialLogs={serialLogs}
              onClearSerial={() => setSerialLogs('')}
            />
          </section>

          {/* Right Column: Interactive SVG Board + Circuit Builder + Live Simulator */}
          <section className="lg:col-span-7 flex flex-col gap-3">
            <ArduinoBoardSVG
              board={board}
              simState={simState}
              placedComponents={placedComponents}
              codePins={validation.codePins}
              mismatchedPins={validation.mismatchedPins}
              onPinClick={(pinLabel) => {
                setSelectedPinFromBoard(pinLabel);
                showToast(`পিন ${pinLabel} নির্বাচিত হয়েছে`);
              }}
            />

            <CircuitBuilder
              selectedPinFromBoard={selectedPinFromBoard}
              placedComponents={placedComponents}
              onAddComponent={handleAddComponent}
              onRemoveComponent={handleRemoveComponent}
              onToggleProp={handleToggleProp}
              onAutoWire={handleAutoWire}
              onClearAll={() => setPlacedComponents([])}
            />

            <SimulatorStage
              board={board}
              placedComponents={placedComponents}
              simState={simState}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onButtonChange={(pin, pressed) => simRef.current?.setButtonPressed(pin, pressed)}
              onPotChange={(pin, val) => simRef.current?.setPotValue(pin, val)}
              onUltrasonicChange={(pin, cfg) => simRef.current?.setUltrasonicConfig(pin, cfg)}
            />

            <ComponentGuidePanel
              activeType={guideType}
              solutions={validation.solutions}
              onApplyFix={handleGuideAction}
            />
          </section>
        </main>
      )}

      <footer className="border-t border-slate-800/80 bg-slate-950 py-2 px-4 text-center text-[11px] text-slate-500">
        {adminConfig.footerText}
      </footer>

      <Suspense fallback={null}>
        {libModalOpen && (
          <LibraryManagerModal
            open={libModalOpen}
            onClose={() => setLibModalOpen(false)}
            installedLibs={installedLibs}
            autoInstallLibs={autoInstallLibs}
            onToggleAutoInstall={setAutoInstallLibs}
            onInstallLib={handleInstallLib}
            onRemoveLib={handleRemoveLib}
            onInsertInclude={handleInsertInclude}
          />
        )}
        {icTesterOpen && <ICTesterModal open={icTesterOpen} onClose={() => setIcTesterOpen(false)} />}
        {multimeterOpen && (
          <MultimeterModal
            open={multimeterOpen}
            onClose={() => setMultimeterOpen(false)}
            board={board}
            customBoardSpec={customBoardSpec}
            simState={simState}
            areNodesConnected={workbenchNetlist.areNodesConnected}
          />
        )}
        {hardwareOpen && (
          <HardwareSerialModal open={hardwareOpen} onClose={() => setHardwareOpen(false)} lang={lang} />
        )}
        {myProjectsOpen && (
          <MyProjectsModal
            open={myProjectsOpen}
            onClose={() => setMyProjectsOpen(false)}
            lang={lang}
            savedProjects={savedProjects}
            currentBoard={board}
            currentCode={code}
            currentComponents={canvasComponents}
            currentWires={wires}
            onSaveProject={handleSaveUserProject}
            onLoadProject={handleLoadUserProject}
            onDeleteProject={handleDeleteUserProject}
            onImportProject={handleLoadUserProject}
          />
        )}
      </Suspense>

      <AdminPanelModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        config={adminConfig}
        onUpdateConfig={(next) => {
          setAdminConfig(next);
          if (currentUser?.role === 'admin' && isFirebaseConfigured()) {
            saveAdminConfigToCloud(next);
          }
          if (next.features?.autoInstallLibs !== undefined) {
            setAutoInstallLibs(next.features.autoInstallLibs);
          }
        }}
        onResetConfig={() => {
          setAdminConfig(DEFAULT_ADMIN_CONFIG);
          showToast('Admin settings reset to default');
        }}
        stats={{
          onlineNow: realtimeStats.onlineNow,
          totalUsers: realtimeStats.totalUsers,
          totalProjects: visibleProjects.length,
          activeTools:
            PALETTE_COMPONENTS.length +
            (adminConfig.customTools?.length || 0) -
            (adminConfig.disabledTools?.length || 0),
          installedLibs: installedLibs.length,
          canvasParts: canvasComponents.length,
          wires: wires.length,
        }}
        usersList={realtimeStats.usersList}
        onClearAllStorage={() => {
          localStorage.clear();
          showToast('সব সেভ করা ডেটা মুছে ফেলা হয়েছে');
          setTimeout(() => window.location.reload(), 700);
        }}
      />
    </div>
  );
}
