import React, { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";

// --- START: MOCKED DEPENDENCIES ---

// Mock Atom의 타입을 정의합니다.
type MockRecoilAtom<T> = { key: string; default: T };

// Mock for Recoil: atom 타입 정의를 수정하여 'default' 속성을 인식하도록 합니다.
const useRecoilState = <T,>(atom: MockRecoilAtom<T>) => useState(atom.default);
const useRecoilValue = <T,>(atom: MockRecoilAtom<T>) => useState(atom.default)[0];

// Mock for @store/atoms
const googleCalendarSyncState = {
  key: 'googleCalendarSyncState',
  default: { isConnected: false, lastSync: null as Date | null },
};
const eventsState = {
  key: 'eventsState',
  default: [
    { id: 'evt1', summary: '앱 이벤트 1', start: '2025-10-28T10:00:00', end: '2025-10-28T11:00:00' },
  ],
};

// Mock for @services/googleCalendarService & @utils/electronStore
const googleCalendarService = {
  exchangeCodeForTokens: async (code: string) => { console.log("MOCK: Exchanging code:", code); await new Promise(res => setTimeout(res, 500)); },
  revokeTokens: async () => { console.log("MOCK: Revoking tokens"); await new Promise(res => setTimeout(res, 300)); },
  listCalendars: async () => {
    console.log("MOCK: Listing calendars");
    await new Promise(res => setTimeout(res, 500));
    return [{ id: 'primary', summary: '개인' }, { id: 'work', summary: '업무' }];
  },
};
const electronStore = {
  get: async (key: string) => JSON.parse(localStorage.getItem(key) || 'null'),
  set: async (key: string, value: any) => localStorage.setItem(key, JSON.stringify(value)),
  delete: async (key: string) => localStorage.removeItem(key),
};

// Mock for @hooks/useGoogleCalendarSync
const useGoogleCalendarSync = () => {
    const [isSyncing, setIsSyncing] = useState(false);
    const importFromGoogle = async (timeMin: Date, timeMax: Date, calendarIds: string[]) => {
        setIsSyncing(true);
        toast.loading('가져오는 중...');
        await new Promise(res => setTimeout(res, 1000));
        toast.dismiss();
        toast.success(`${calendarIds.length}개 캘린더에서 가져왔습니다.`);
        setIsSyncing(false);
    };
    const exportMultipleToGoogle = async (events: any[]) => {
        setIsSyncing(true);
        toast.loading('내보내는 중...');
        await new Promise(res => setTimeout(res, 1000));
        toast.dismiss();
        toast.success(`${events.length}개 이벤트를 내보냈습니다.`);
        setIsSyncing(false);
    };
    const syncBidirectional = async () => { toast('양방향 동기화 미구현'); };
    return { importFromGoogle, exportMultipleToGoogle, syncBidirectional, isSyncing };
};

// Mock Icon Prop 타입을 정의합니다.
type IconProps = React.SVGProps<SVGSVGElement> & { size?: number | string };

// Mock for react-icons: 'size' prop을 받아서 width/height로 변환하도록 수정합니다.
const IconBase = ({ children, size, ...props }: { children: React.ReactNode; size?: number | string; [key: string]: any }) => (
    <svg width={size} height={size} {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const FcGoogle = (props: IconProps) => <svg width={props.size} height={props.size} {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.447-2.274 4.481-4.242 5.621l6.19 5.238C42.012 36.49 44 30.638 44 24c0-1.341-.138-2.65-.389-3.917z"></path></svg>;
const FiDownload = (props: IconProps) => <IconBase {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></IconBase>;
const FiUpload = (props: IconProps) => <IconBase {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></IconBase>;
const FiRefreshCw = (props: IconProps) => <IconBase {...props}><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></IconBase>;
const FiArrowLeft = (props: IconProps) => <IconBase {...props}><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></IconBase>;
const FiCheck = (props: IconProps) => <IconBase {...props}><polyline points="20 6 9 17 4 12"></polyline></IconBase>;
const FiLogOut = (props: IconProps) => <IconBase {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></IconBase>;

// --- END: MOCKED DEPENDENCIES ---

type GoogleCalendar = {
  id: string;
  summary: string;
};

type GoogleCalendarSyncPanelProps = {
  onClose: () => void;
};

const GoogleCalendarSyncPanel: React.FC<GoogleCalendarSyncPanelProps> = ({ onClose }) => {
  const [syncState, setSyncState] = useRecoilState(googleCalendarSyncState);
  const events = useRecoilValue(eventsState);
  const { importFromGoogle, exportMultipleToGoogle, syncBidirectional, isSyncing } = useGoogleCalendarSync();

  const [isConnecting, setIsConnecting] = useState(false);
  const [showCalendarSelection, setShowCalendarSelection] = useState(false);
  const [availableCalendars, setAvailableCalendars] = useState<GoogleCalendar[]>([]);
  const [selectedCalendarIds, setSelectedCalendarIds] = useState<string[]>([]);
  const [isLoadingCalendars, setIsLoadingCalendars] = useState(false);

  useEffect(() => {
    const removeListener = window.electronApi?.on('google-auth-code', async (code: string) => {
      try {
        toast.loading("인증 정보를 처리 중입니다...");
        await googleCalendarService.exchangeCodeForTokens(code);
        setSyncState({ isConnected: true, lastSync: new Date() });
        toast.dismiss();
        toast.success("구글 캘린더가 성공적으로 연동되었습니다!");
      } catch (error) {
        toast.dismiss();
        toast.error("인증 처리 중 오류가 발생했습니다.");
      } finally {
        setIsConnecting(false);
      }
    });
    return () => removeListener?.();
  }, [setSyncState]);

  useEffect(() => {
    const loadSelectedCalendars = async () => {
      const saved = await electronStore.get("selectedGoogleCalendars");
      if (saved && Array.isArray(saved)) setSelectedCalendarIds(saved);
    };
    if (syncState.isConnected) loadSelectedCalendars();
  }, [syncState.isConnected]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await window.electronApi.googleOAuth.start();
      toast("인증 창이 열립니다. Google 로그인 후 돌아오세요.");
    } catch (error) {
      toast.error("구글 캘린더 연동에 실패했습니다.");
      setIsConnecting(false);
    }
  };
 
  const handleDisconnect = async () => {
    if (!window.confirm("구글 캘린더 연동을 해제하시겠습니까?")) return;
    try {
      await googleCalendarService.revokeTokens();
      setSyncState({ isConnected: false, lastSync: null });
      await electronStore.delete("selectedGoogleCalendars");
      setShowCalendarSelection(false);
      toast.success("구글 캘린더 연동이 해제되었습니다.");
    } catch (error) {
      toast.error("연동 해제 중 오류가 발생했습니다.");
    }
  };
 
  const loadCalendars = async () => {
    setIsLoadingCalendars(true);
    try {
      const calendars = await googleCalendarService.listCalendars();
      setAvailableCalendars(calendars);
      const saved = await electronStore.get("selectedGoogleCalendars");
      if (saved && Array.isArray(saved) && saved.length > 0) {
        setSelectedCalendarIds(saved.filter(id => calendars.some(c => c.id === id)));
      } else {
        setSelectedCalendarIds(calendars.map(c => c.id));
      }
      setShowCalendarSelection(true);
    } catch (error) {
      toast.error("캘린더 목록을 불러오는 데 실패했습니다.");
    } finally {
      setIsLoadingCalendars(false);
    }
  };

  const toggleCalendar = (id: string) => setSelectedCalendarIds(p => p.includes(id) ? p.filter(i => i !== id) : [...p, id]);
  const toggleAllCalendars = () => setSelectedCalendarIds(s => s.length === availableCalendars.length ? [] : availableCalendars.map(c => c.id));
  const handleImportClick = () => loadCalendars();
  const handleImport = async () => {
    if (selectedCalendarIds.length === 0) {
      toast.error("최소 1개 이상의 캘린더를 선택해주세요.");
      return;
    }
    try {
      await electronStore.set("selectedGoogleCalendars", selectedCalendarIds);
      const now = new Date();
      const timeMin = new Date(new Date().setMonth(now.getMonth() - 1));
      const timeMax = new Date(new Date().setMonth(now.getMonth() + 2));
      await importFromGoogle(timeMin, timeMax, selectedCalendarIds);
      setShowCalendarSelection(false);
    } catch (error) {
      toast.error("가져오기 중 오류가 발생했습니다.");
    }
  };
  const handleExport = async () => {
    if (events.length === 0) return toast.error("내보낼 이벤트가 없습니다.");
    if (!window.confirm(`${events.length}개의 이벤트를 구글 캘린더로 보내시겠습니까?`)) return;
    await exportMultipleToGoogle(events);
  };
 
  return (
    <div className="modal">
      <div className="overlay" onClick={onClose} />
      <div className="content">
        <div className="header">
          <h2><FcGoogle size={32} /> 구글 캘린더</h2>
          <button className="closeButton" onClick={onClose}>×</button>
        </div>
        <div className="body">
          {!syncState.isConnected ? (
            <div className="connectSection">
              <p className="description">구글 캘린더와 연동하여 이벤트를 동기화하세요.</p>
              <button className="connectButton" onClick={handleConnect} disabled={isConnecting}>
                {isConnecting ? <><FiRefreshCw className="spinning" /> 연동 중...</> : <><FcGoogle size={24} /> 구글 계정으로 연동하기</>}
              </button>
            </div>
          ) : showCalendarSelection ? (
            <div className="calendarSelection">
              <div className="selectionHeader">
                <button className="backButton" onClick={() => setShowCalendarSelection(false)}><FiArrowLeft /> 뒤로</button>
                <h3>가져올 캘린더 선택</h3>
              </div>
              <div className="calendarList">
                <div className="calendarItem">
                  <input type="checkbox" id="toggle-all" checked={availableCalendars.length > 0 && selectedCalendarIds.length === availableCalendars.length} onChange={toggleAllCalendars} disabled={isLoadingCalendars} />
                  <label htmlFor="toggle-all"><strong>모두 선택</strong></label>
                </div>
                {isLoadingCalendars ? <p>캘린더 목록을 불러오는 중...</p> : availableCalendars.map(cal => (
                  <div key={cal.id} className="calendarItem">
                    <input type="checkbox" id={cal.id} checked={selectedCalendarIds.includes(cal.id)} onChange={() => toggleCalendar(cal.id)} />
                    <label htmlFor={cal.id}>{cal.summary}</label>
                  </div>
                ))}
              </div>
              <div className="selectionActions">
                <button className="actionButton primary" onClick={handleImport} disabled={isSyncing || selectedCalendarIds.length === 0}>
                  <FiCheck /> {selectedCalendarIds.length}개 캘린더에서 가져오기
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="section">
                <h3>동기화 작업</h3>
                <div className="actions">
                  <button className="actionButton" onClick={handleImportClick} disabled={isSyncing || isLoadingCalendars}><FiDownload size={20} /><div><strong>가져오기</strong><p>구글 캘린더에서 이벤트 가져오기</p></div></button>
                  <button className="actionButton" onClick={handleExport} disabled={isSyncing || events.length === 0}><FiUpload size={20} /><div><strong>보내기</strong><p>구글 캘린더로 이벤트 보내기 ({events.length}개)</p></div></button>
                  <button className="actionButton primary" onClick={syncBidirectional} disabled={isSyncing}><FiRefreshCw size={20} /><div><strong>양방향 동기화</strong><p>구글 캘린더와 완전 동기화</p></div></button>
                </div>
              </div>
              <button className="disconnectButton" onClick={handleDisconnect} disabled={isConnecting}><FiLogOut /> 연동 해제</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default GoogleCalendarSyncPanel;