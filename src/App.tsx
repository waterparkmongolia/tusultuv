import { useState, useMemo, useEffect, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutGrid, 
  MessageSquare, 
  Heart, 
  User, 
  Zap,
  ChevronRight,
  Star,
  Clock,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Info,
  Plus,
  ArrowUpRight,
  ArrowLeft,
  CheckCircle2,
  MoreHorizontal,
  Camera,
  LogOut,
  Phone,
  Mail,
  UserPlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type Tab = 'projects' | 'ask' | 'volunteer';
type View = 'home' | 'profile' | 'create-project';

type Rank = 'PLATFORM' | 'VIP' | 'Diamond' | 'Gold' | 'Silver' | 'Bronze' | 'Basic';

type AskType = 'free' | 'pro';

interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  phone: string;
  email: string;
  profileImage?: string;
  coverImage?: string;
  referralCode: string;
  mvpRights: number;
  rank: Rank;
  stats: {
    supporters: number;
    superSupport: number;
    supported: number;
    socialWorks: number;
    projectsDone: number;
    helpedCount: number;
    votes: number;
  };
}

const TAKEN_USERNAMES = ['admin', 'javkhlan', 'temuulen', 'bat'];

interface SupportEntry {
  userId: string;
  userName: string;
  userHandle: string;
  amount: number;
  timestamp: number;
}

interface AskRequest {
  id: string;
  userName: string;
  userHandle: string;
  rank: Rank;
  description: string;
  likes: number;
  dislikes: number;
  supportedCount: number;
  superSupportCount: number;
  isSupported?: boolean;
  userVote?: 'like' | 'dislike';
  type: AskType;
  proAmount?: number;
  createdAt: number;
  supports?: SupportEntry[];
}

interface Project {
  id: string;
  name: string;
  budget: number;
  website: string;
  description: string;
  image: string;
  userName: string;
  userHandle: string;
  rank: Rank;
  likes: number;
  dislikes: number;
  superSupportCount: number;
  investCount: number;
  currentBudget: number;
  createdAt: number;
}

const formatNumber = (num: number): string => {
  if (isNaN(num)) return "0";
  if (num < 1000) return num.toString();
  if (num < 1000000) {
    const k = num / 1000;
    return k >= 10 ? `${k.toFixed(k < 100 ? 1 : 0)}K` : `${k.toFixed(1)}K`;
  }
  if (num < 1000000000) {
    const m = num / 1000000;
    return `${m.toFixed(1)}M`;
  }
  const t = num / 1000000000000;
  return `${t.toFixed(1)}T`;
};

const RANK_PRIORITY: Record<Rank, number> = {
  'PLATFORM': -1,
  'VIP': 0,
  'Diamond': 1,
  'Gold': 2,
  'Silver': 3,
  'Bronze': 4,
  'Basic': 5
};

const RANK_STYLES: Record<Rank, string> = {
  'PLATFORM': 'bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-white border-amber-300 shadow-amber-500/50 ring-2 ring-amber-400/30 font-black tracking-[0.2em]',
  'VIP': 'bg-purple-600 text-white border-purple-400 shadow-purple-500/50',
  'Diamond': 'bg-cyan-500 text-white border-cyan-300 shadow-cyan-500/50',
  'Gold': 'bg-amber-500 text-white border-amber-300 shadow-amber-500/50',
  'Silver': 'bg-slate-400 text-white border-slate-200 shadow-slate-400/50',
  'Bronze': 'bg-orange-700 text-white border-orange-500 shadow-orange-700/50',
  'Basic': 'bg-muted text-muted-foreground border-muted-foreground/20 shadow-none'
};

const BANKS = [
  { id: 'khan', name: 'Хаан Банк', color: 'bg-[#006a4e]' },
  { id: 'golomt', name: 'Голомт Банк', color: 'bg-[#004b8d]' },
  { id: 'state', name: 'Төрийн Банк', color: 'bg-[#f8a41b]' },
  { id: 'tdb', name: 'ХХБанк', color: 'bg-[#002d72]' },
];

export default function App() {
  const [view, setView] = useState<View>('home');
  const [activeTab, setActiveTab] = useState<Tab>('projects');
  const [authView, setAuthView] = useState<'login' | 'register' | 'none'>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Registration State
  const [regData, setRegData] = useState({
    name: '',
    username: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    referralCode: '',
    profileImage: '',
    coverImage: ''
  });
  const [regError, setRegError] = useState('');

  const [loginData, setLoginData] = useState({
    identifier: '', // phone or email
    password: ''
  });

  // User Stats State (Simulated)
  const [mvpRights, setMvpRights] = useState(1000);
  const [supportHistory, setSupportHistory] = useState<number[]>([]);
  const [stats, setStats] = useState({
    supporters: 0,
    superSupport: 0,
    supported: 0,
    socialWorks: 0,
    projectsDone: 0,
    helpedCount: 0,
    votes: 0
  });

  const [electionDialogOpen, setElectionDialogOpen] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('mvp_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      setMvpRights(user.mvpRights || 5000000);
      setStats({
        supporters: user.stats?.supporters || 0,
        superSupport: user.stats?.superSupport || 0,
        supported: user.stats?.supported || 0,
        socialWorks: user.stats?.socialWorks || 0,
        projectsDone: user.stats?.projectsDone || 0,
        helpedCount: user.stats?.helpedCount || 0,
        votes: user.stats?.votes || 0
      });
      setAuthView('none');
    }
  }, []);

  // Sync currentUser to localStorage whenever it changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('mvp_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const handleRegister = () => {
    setRegError('');
    if (!regData.name || !regData.username || !regData.phone || !regData.email || !regData.password) {
      setRegError('Бүх талбарыг бөглөнө үү.');
      return;
    }

    if (regData.password !== regData.confirmPassword) {
      setRegError('Нууц үг зөрүүтэй байна.');
      return;
    }

    if (TAKEN_USERNAMES.includes(regData.username.toLowerCase())) {
      setRegError('Энэ username бүртгэлтэй байна.');
      return;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: regData.name,
      username: regData.username,
      password: regData.password,
      phone: regData.phone,
      email: regData.email,
      profileImage: regData.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${regData.username}`,
      coverImage: regData.coverImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200",
      referralCode: regData.phone,
      mvpRights: regData.referralCode ? 5100000 : 5000000,
      rank: 'Basic',
      stats: {
        supporters: 0,
        superSupport: 0,
        supported: 0,
        socialWorks: 0,
        projectsDone: 0,
        helpedCount: 0,
        votes: 0
      }
    };

    setCurrentUser(newUser);
    setMvpRights(newUser.mvpRights);
    setStats(newUser.stats);
    localStorage.setItem('mvp_user', JSON.stringify(newUser));
    setAuthView('none');
  };

  const handleLogin = () => {
    const savedUser = localStorage.getItem('mvp_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      if ((user.phone === loginData.identifier || user.email === loginData.identifier) && user.password === loginData.password) {
        setCurrentUser(user);
        setMvpRights(user.mvpRights);
        setStats(user.stats);
        setAuthView('none');
        return;
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthView('login');
  };

  const handleVote = () => {
    if (currentUser) {
      const updatedStats = { ...stats, votes: (stats.votes || 0) + 1 };
      setStats(updatedStats);
      const updatedUser = { ...currentUser, stats: updatedStats };
      setCurrentUser(updatedUser);
      localStorage.setItem('mvp_user', JSON.stringify(updatedUser));
    }
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>, type: 'profile' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRegData(prev => ({
          ...prev,
          [type === 'profile' ? 'profileImage' : 'coverImage']: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };
  const [isSupportedByMe, setIsSupportedByMe] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [supportStep, setSupportStep] = useState<'amount' | 'bank' | 'success'>('amount');
  const [selectedBank, setSelectedBank] = useState<string | null>(null);

  const userRank = currentUser?.rank || 'Basic';

  // Admin State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [platformInput, setPlatformInput] = useState('');

  const handleAdminLogin = () => {
    if (adminEmail === 'tusultuv@gmail.com' && adminPassword === 'Pw#Admin1$') {
      setIsAdminLoggedIn(true);
      setAdminError('');
    } else {
      setAdminError('Нэвтрэх нэр эсвэл нууц үг буруу байна');
    }
  };

  const handlePostPlatform = () => {
    if (!platformInput.trim()) return;
    const newRequest: AskRequest = {
      id: `platform-${Date.now()}`,
      userName: 'PLATFORM ADMIN',
      userHandle: '@platform',
      rank: 'PLATFORM',
      description: platformInput,
      likes: 0,
      dislikes: 0,
      supportedCount: 0,
      superSupportCount: 0,
      type: 'pro',
      proAmount: 999999,
      createdAt: Date.now(),
    };
    setRequests([newRequest, ...requests]);
    setPlatformInput('');
    setAdminDialogOpen(false);
  };

  // Ask Tab State
  const [canAsk, setCanAsk] = useState(false);
  const [hasEverHelped, setHasEverHelped] = useState(false);
  const [askInput, setAskInput] = useState('');
  const [askType, setAskType] = useState<AskType>('free');
  const [askProAmount, setAskProAmount] = useState<number>(1000);
  const [supportingId, setSupportingId] = useState<string | null>(null);
  const [supportAmount, setSupportAmount] = useState<number>(0);
  const [askSort, setAskSort] = useState<'rank' | 'likes' | 'support'>('rank');
  const [projects, setProjects] = useState<Project[]>([
    {
      id: 'p1',
      name: 'Үнэлгээний Нэгдсэн Систем Платформ',
      budget: 100000000,
      website: 'www.uns.mn',
      description: 'Монгол улсын хэмжээнд бүх төрлийн үнэлгээг нэгтгэсэн ухаалаг систем.',
      image: 'https://picsum.photos/seed/uns/800/450',
      userName: 'Админ',
      userHandle: '@admin',
      rank: 'PLATFORM',
      likes: 1200,
      dislikes: 5,
      superSupportCount: 45,
      investCount: 12,
      currentBudget: 25000000,
      createdAt: Date.now() - 86400000
    }
  ]);

  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    budget: '',
    website: '',
    description: '',
    image: ''
  });

  const handleProjectImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProject({ ...newProject, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProject = () => {
    if (!currentUser) return;
    if (!newProject.name || !newProject.budget || !newProject.description) return;

    const project: Project = {
      id: `project-${Date.now()}`,
      name: newProject.name,
      budget: Number(newProject.budget),
      website: newProject.website,
      description: newProject.description,
      image: newProject.image || `https://picsum.photos/seed/${Date.now()}/800/450`,
      userName: currentUser.name,
      userHandle: currentUser.username,
      rank: currentUser.rank,
      likes: 0,
      dislikes: 0,
      superSupportCount: 0,
      investCount: 0,
      currentBudget: 0,
      createdAt: Date.now()
    };

    setProjects([project, ...projects]);
    setNewProject({ name: '', budget: '', website: '', description: '', image: '' });
    setIsProjectDialogOpen(false);
    setView('home');
  };

  const [actionSuccess, setActionSuccess] = useState<{id: string, type: string} | null>(null);

  const handleProjectAction = (id: string, action: 'like' | 'dislike' | 'super' | 'invest', amount?: number) => {
    if ((action === 'super' || action === 'invest') && amount) {
      if (mvpRights < amount) {
        alert('Таны үлдэгдэл хүрэлцэхгүй байна.');
        return;
      }
      const newMvpRights = mvpRights - amount;
      setMvpRights(newMvpRights);
      
      if (currentUser) {
        const updatedUser = { ...currentUser, mvpRights: newMvpRights };
        setCurrentUser(updatedUser);
        localStorage.setItem('mvp_user', JSON.stringify(updatedUser));
      }
    }

    setProjects(prev => prev.map(p => {
      if (p.id === id) {
        if (action === 'like') return { ...p, likes: p.likes + 1 };
        if (action === 'dislike') return { ...p, dislikes: p.dislikes + 1 };
        if (action === 'super' && amount) {
          setActionSuccess({ id, type: 'super' });
          setTimeout(() => setActionSuccess(null), 2000);
          return { 
            ...p, 
            superSupportCount: p.superSupportCount + 1,
            currentBudget: p.currentBudget + amount
          };
        }
        if (action === 'invest' && amount) {
          setActionSuccess({ id, type: 'invest' });
          setTimeout(() => setActionSuccess(null), 2000);
          return { 
            ...p, 
            investCount: p.investCount + 1,
            currentBudget: p.currentBudget + amount
          };
        }
      }
      return p;
    }));
  };

  const [requests, setRequests] = useState<AskRequest[]>([
    {
      id: '1',
      userName: 'Б. Тэмүүлэн',
      userHandle: '@temuulen_b',
      rank: 'Gold',
      description: 'React Native дээр хэрхэн push notification тохируулах вэ? Туршлагаасаа хуваалцаач.',
      likes: 1250,
      dislikes: 12,
      supportedCount: 45,
      superSupportCount: 3,
      type: 'pro',
      proAmount: 5000,
      createdAt: Date.now() - 3600000,
    },
    {
      id: '2',
      userName: 'А. Сарнай',
      userHandle: '@sarnai_a',
      rank: 'VIP',
      description: 'Дизайн систем боловсруулахдаа юуг хамгийн түрүүнд анхаарах ёстой вэ?',
      likes: 8900,
      dislikes: 5,
      supportedCount: 120,
      superSupportCount: 15,
      type: 'pro',
      proAmount: 10000,
      createdAt: Date.now() - 7200000,
    },
    {
      id: '3',
      userName: 'Д. Бат',
      userHandle: '@bat_d',
      rank: 'Basic',
      description: 'Шинэ суралцагчдад зориулсан хамгийн шилдэг эх сурвалжууд юу вэ?',
      likes: 540,
      dislikes: 2,
      supportedCount: 12,
      superSupportCount: 0,
      type: 'free',
      createdAt: Date.now() - 1800000,
    }
  ]);

  const sortedRequests = useMemo(() => {
    let base = [...requests];
    
    // Filter out expired free requests (1 day limit)
    const now = Date.now();
    base = base.filter(req => {
      if (req.type === 'free') {
        const oneDay = 24 * 60 * 60 * 1000;
        return (now - req.createdAt) < oneDay;
      }
      return true;
    });

    if (askSort === 'rank') {
      return base.sort((a, b) => {
        if (a.rank === 'PLATFORM' && b.rank !== 'PLATFORM') return -1;
        if (a.rank !== 'PLATFORM' && b.rank === 'PLATFORM') return 1;
        if (RANK_PRIORITY[a.rank] !== RANK_PRIORITY[b.rank]) {
          return RANK_PRIORITY[a.rank] - RANK_PRIORITY[b.rank];
        }
        if (a.type !== b.type) {
          return a.type === 'pro' ? -1 : 1;
        }
        if (a.type === 'pro' && b.type === 'pro' && a.proAmount !== b.proAmount) {
          return (b.proAmount || 0) - (a.proAmount || 0);
        }
        return b.createdAt - a.createdAt;
      });
    }
    if (askSort === 'likes') {
      return base.sort((a, b) => {
        if (a.rank === 'PLATFORM' && b.rank !== 'PLATFORM') return -1;
        if (a.rank !== 'PLATFORM' && b.rank === 'PLATFORM') return 1;
        return b.likes - a.likes;
      });
    }
    if (askSort === 'support') {
      return base.sort((a, b) => {
        if (a.rank === 'PLATFORM' && b.rank !== 'PLATFORM') return -1;
        if (a.rank !== 'PLATFORM' && b.rank === 'PLATFORM') return 1;
        return (b.supportedCount + b.superSupportCount) - (a.supportedCount + a.superSupportCount);
      });
    }
    return base;
  }, [requests, askSort]);

  const mvpAverage = useMemo(() => {
    const validHistory = supportHistory.filter(val => !isNaN(val));
    if (validHistory.length === 0) return 0;
    const sum = validHistory.reduce((a, b) => a + b, 0);
    return Math.round(sum / validHistory.length);
  }, [supportHistory]);

  const handleSupport = () => {
    if (!isSupportedByMe) {
      const amount = mvpRights; // Default support amount
      setSupportHistory([...supportHistory, amount]);
      setStats(prev => ({ ...prev, supporters: prev.supporters + 1 }));
      setIsSupportedByMe(true);
    }
  };

  const handleUnsupport = () => {
    if (isSupportedByMe) {
      setStats(prev => ({ ...prev, supporters: Math.max(0, prev.supporters - 1) }));
      setIsSupportedByMe(false);
      // In a real app, we'd remove the specific entry from history
    }
  };

  const handleSuperSupport = (amount: number) => {
    setSupportAmount(amount);
    setSupportStep('bank');
  };

  const confirmProfileSuperSupport = () => {
    if (!selectedBank || supportAmount <= 0) return;
    
    setSupportHistory([...supportHistory, supportAmount]);
    setStats(prev => ({ 
      ...prev, 
      supporters: prev.supporters + 1,
      superSupport: prev.superSupport + supportAmount 
    }));
    setSupportStep('success');
  };

  const handleHelpOthers = (type: 'help' | 'support' | 'invest' | 'invite' = 'help') => {
    const rewards = {
      help: 100,
      support: 100,
      invest: 1000,
      invite: 10
    };
    
    // Initial reward logic
    if (!hasEverHelped) {
      setMvpRights(1000);
      setHasEverHelped(true);
    } else {
      setMvpRights(prev => prev + rewards[type]);
    }

    setStats(prev => ({ ...prev, supported: prev.supported + 1 }));
    setCanAsk(true); // Allow asking after helping
  };

  const handleGiveSupport = (requestId: string) => {
    setSupportingId(requestId);
    setSupportAmount(0);
    setSupportStep('amount');
    setSelectedBank(null);
  };

  const confirmSupport = (requestId: string) => {
    const amount = supportAmount;
    const req = requests.find(r => r.id === requestId);
    if (!req) return;
    
    const isPlatform = req.rank === 'PLATFORM';
    if (amount <= 0 || (!isPlatform && amount > mvpRights) || !selectedBank) return;
    
    setRequests(prev => prev.map(r => 
      r.id === requestId ? { 
        ...r, 
        isSupported: true, 
        superSupportCount: r.superSupportCount + 1,
        supports: [
          ...(r.supports || []),
          {
            userId: 'current-user',
            userName: currentUser?.name || 'User',
            userHandle: currentUser?.username ? `@${currentUser.username}` : '@user',
            amount: amount,
            timestamp: Date.now()
          }
        ]
      } : r
    ));
    
    // Deduct rights (transferring the amount) if not platform
    if (!isPlatform) {
      setMvpRights(prev => prev - amount);
    }
    
    setStats(prev => ({ 
      ...prev, 
      supported: prev.supported + 1,
      superSupport: prev.superSupport + amount 
    }));
    
    setSupportStep('success');
    setCanAsk(true);
  };

  const handleLike = (id: string) => {
    setRequests(prev => prev.map(req => {
      if (req.id !== id) return req;
      const isLiked = req.userVote === 'like';
      const isDisliked = req.userVote === 'dislike';
      return {
        ...req,
        likes: isLiked ? req.likes - 1 : req.likes + 1,
        dislikes: isDisliked ? req.dislikes - 1 : req.dislikes,
        userVote: isLiked ? undefined : 'like'
      };
    }));
  };

  const handleDislike = (id: string) => {
    setRequests(prev => prev.map(req => {
      if (req.id !== id) return req;
      const isLiked = req.userVote === 'like';
      const isDisliked = req.userVote === 'dislike';
      return {
        ...req,
        dislikes: isDisliked ? req.dislikes - 1 : req.dislikes + 1,
        likes: isLiked ? req.likes - 1 : req.likes,
        userVote: isDisliked ? undefined : 'dislike'
      };
    }));
  };

  const handlePostAsk = () => {
    if (!canAsk) return;
    if (!askInput.trim()) return;

    const newRequest: AskRequest = {
      id: Date.now().toString(),
      userName: currentUser?.name || 'User',
      userHandle: currentUser?.username ? `@${currentUser.username}` : '@user',
      rank: userRank,
      description: askInput,
      likes: 0,
      dislikes: 0,
      supportedCount: 0,
      superSupportCount: 0,
      type: askType,
      proAmount: askType === 'pro' ? askProAmount : undefined,
      createdAt: Date.now(),
    };

    setRequests([newRequest, ...requests]);
    setAskInput('');
    setCanAsk(false); // Reset: Must help again before asking
    setAskProAmount(1000);
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/10">
        <AnimatePresence mode="wait">
          {authView !== 'none' ? (
            <motion.div
              key="auth"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed inset-0 z-[200] flex items-center justify-center bg-background p-4 overflow-y-auto"
            >
              <Card className="w-full max-w-md rounded-3xl border-muted/40 shadow-2xl overflow-hidden">
                <div className="relative h-32 bg-primary/10">
                  {authView === 'register' && (
                    <div className="absolute inset-0">
                      <img 
                        src={regData.coverImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"} 
                        alt="Cover" 
                        className="h-full w-full object-cover opacity-50"
                      />
                      <label className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/20 opacity-0 hover:opacity-100 transition-opacity">
                        <Camera className="h-6 w-6 text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover')} />
                      </label>
                    </div>
                  )}
                  <div className="absolute -bottom-12 left-6">
                    <div className="relative">
                      <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                        <AvatarImage src={regData.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${regData.username || 'default'}`} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      {authView === 'register' && (
                        <label className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/20 rounded-full opacity-0 hover:opacity-100 transition-opacity">
                          <Camera className="h-5 w-5 text-white" />
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'profile')} />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                <CardContent className="pt-16 pb-8 px-8 space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold tracking-tight">
                      {authView === 'login' ? 'Тавтай морил' : 'Бүртгүүлэх'}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {authView === 'login' ? 'Нэвтрэх мэдээллээ оруулна уу.' : 'Мэдээллээ бөглөж MVP болоорой.'}
                    </p>
                  </div>

                  {authView === 'login' ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Утас эсвэл Email</label>
                        <input 
                          type="text"
                          placeholder="Утасны дугаар эсвэл Email"
                          className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                          value={loginData.identifier}
                          onChange={(e) => setLoginData(prev => ({ ...prev, identifier: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Нууц үг</label>
                        <input 
                          type="password"
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                          value={loginData.password}
                          onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                        />
                      </div>
                      <Button className="w-full rounded-xl h-12 font-bold text-lg shadow-lg shadow-primary/20" onClick={handleLogin}>
                        Нэвтрэх
                      </Button>
                      <p className="text-center text-sm text-muted-foreground">
                        Бүртгэлгүй юу? <button className="text-primary font-bold" onClick={() => setAuthView('register')}>Бүртгүүлэх</button>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {regError && (
                        <div className="bg-destructive/10 text-destructive text-xs p-3 rounded-xl font-medium border border-destructive/20">
                          {regError}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Нэр</label>
                          <input 
                            type="text"
                            placeholder="Бүрэн нэр"
                            className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                            value={regData.name}
                            onChange={(e) => setRegData(prev => ({ ...prev, name: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Username</label>
                          <input 
                            type="text"
                            placeholder="username"
                            className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                            value={regData.username}
                            onChange={(e) => setRegData(prev => ({ ...prev, username: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Нууц үг</label>
                          <input 
                            type="password"
                            placeholder="••••••••"
                            className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                            value={regData.password}
                            onChange={(e) => setRegData(prev => ({ ...prev, password: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Давтах</label>
                          <input 
                            type="password"
                            placeholder="••••••••"
                            className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                            value={regData.confirmPassword}
                            onChange={(e) => setRegData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Утасны дугаар</label>
                        <input 
                          type="tel"
                          placeholder="Утасны дугаар"
                          className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                          value={regData.phone}
                          onChange={(e) => setRegData(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</label>
                        <input 
                          type="email"
                          placeholder="Email хаяг"
                          className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                          value={regData.email}
                          onChange={(e) => setRegData(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Урилгын код (Сонголттой)</label>
                        <input 
                          type="text"
                          placeholder="Урьсан хүний утасны дугаар"
                          className="w-full rounded-xl border border-muted/40 bg-muted/5 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                          value={regData.referralCode}
                          onChange={(e) => setRegData(prev => ({ ...prev, referralCode: e.target.value }))}
                        />
                        {regData.referralCode && <p className="text-[10px] text-primary font-bold">+100₮ Бонус эрх нэмэгдэнэ!</p>}
                      </div>
                      <Button className="w-full rounded-xl h-12 font-bold text-lg shadow-lg shadow-primary/20" onClick={handleRegister}>
                        Бүртгүүлэх
                      </Button>
                      <p className="text-center text-sm text-muted-foreground">
                        Бүртгэлтэй юу? <button className="text-primary font-bold" onClick={() => setAuthView('login')}>Нэвтрэх</button>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ) : view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Top Navigation */}
              <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                  <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('profile')}>
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold"
                    >
                      Г
                    </motion.div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold tracking-tight leading-none">{currentUser?.name || 'User'}</span>
                      <span className="text-[10px] text-muted-foreground">{currentUser?.username ? `@${currentUser.username}` : '@user'}</span>
                    </div>
                  </div>

                  <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
                    <button className="transition-colors hover:text-primary">Хүсэлт</button>
                    <button onClick={() => setPricingOpen(true)} className="transition-colors hover:text-primary">Pricing</button>
                    <a href="#" className="transition-colors hover:text-primary">Subscription</a>
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setView('profile')}>
                      <User className="h-5 w-5" />
                    </Button>
                  </nav>

                  <div className="md:hidden flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setPricingOpen(true)}>
                      <ShieldCheck className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setView('profile')}>
                      <User className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </header>

              {/* Main Content */}
              <main className="container mx-auto px-4 pt-8 pb-24">
                <AnimatePresence mode="wait">
                  {activeTab === 'projects' && (
                    <motion.div
                      key="projects"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-8"
                    >
                      {/* Project Header & Add Button */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex flex-col gap-1">
                          <h2 className="text-3xl font-bold tracking-tight">Төслүүд</h2>
                          <p className="text-muted-foreground">Нийтлэгдсэн төслүүдтэй танилцаж, дэмжлэг үзүүлээрэй.</p>
                        </div>
                        
                        {currentUser && (
                          <Button 
                            className="rounded-2xl h-12 px-6 gap-2 font-bold shadow-lg shadow-primary/20"
                            onClick={() => setView('create-project')}
                          >
                            <Plus className="h-5 w-5" />
                            Төсөл Оруулах
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                          <Card key={project.id} className="group overflow-hidden border-muted/40 transition-all hover:border-primary/50 hover:shadow-xl flex flex-col rounded-3xl">
                            <div className="aspect-video w-full bg-muted relative overflow-hidden">
                              <img 
                                src={project.image} 
                                alt={project.name}
                                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute top-4 right-4">
                                <Badge className={RANK_STYLES[project.rank]}>
                                  {project.rank}
                                </Badge>
                              </div>
                            </div>
                            <CardHeader className="p-5 space-y-1">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-xl font-bold line-clamp-1">{project.name}</CardTitle>
                                {project.website && (
                                  <a href={`https://${project.website}`} target="_blank" rel="noreferrer" className="text-primary hover:text-primary/80">
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                )}
                              </div>
                              <CardDescription className="flex items-center gap-1 text-primary font-medium">
                                {project.userHandle}
                              </CardDescription>
                            </CardHeader>
                            <CardContent className="p-5 pt-0 flex-grow space-y-4">
                              <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                                {project.description}
                              </p>
                              
                              <div className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                  <span className="text-muted-foreground">Одоогийн төсөв:</span>
                                  <span className="text-primary">{project.currentBudget.toLocaleString()}₮</span>
                                </div>
                                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-primary transition-all duration-1000" 
                                    style={{ width: `${Math.min(100, (project.currentBudget / project.budget) * 100)}%` }}
                                  />
                                </div>
                                <div className="flex justify-between text-[10px] text-muted-foreground">
                                  <span>Зорилго: {project.budget.toLocaleString()}₮</span>
                                  <span>{Math.round((project.currentBudget / project.budget) * 100)}%</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 pt-2">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="rounded-xl gap-2 text-xs h-9"
                                  onClick={() => handleProjectAction(project.id, 'like')}
                                >
                                  <TrendingUp className="h-3.5 w-3.5 text-green-500" />
                                  {formatNumber(project.likes)} Like
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="rounded-xl gap-2 text-xs h-9"
                                  onClick={() => handleProjectAction(project.id, 'dislike')}
                                >
                                  <TrendingUp className="h-3.5 w-3.5 text-red-500 rotate-180" />
                                  {formatNumber(project.dislikes)} Dislike
                                </Button>
                                
                                <Dialog>
                                  <DialogTrigger render={
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="rounded-xl gap-2 text-xs h-9 col-span-1"
                                    />
                                  }>
                                    <Zap className="h-3.5 w-3.5 text-amber-500" />
                                    {formatNumber(project.superSupportCount)} Super
                                  </DialogTrigger>
                                  <DialogContent className="rounded-3xl max-w-[320px]">
                                    <DialogHeader>
                                      <DialogTitle>Super Support</DialogTitle>
                                      <DialogDescription>Дэмжих дүнгээ сонгоно уу</DialogDescription>
                                    </DialogHeader>
                                    {actionSuccess?.id === project.id && actionSuccess?.type === 'super' ? (
                                      <div className="py-8 flex flex-col items-center gap-3 text-center">
                                        <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                                          <CheckCircle2 className="h-6 w-6 text-green-500" />
                                        </div>
                                        <p className="font-bold text-lg">Амжилттай дэмжлээ!</p>
                                      </div>
                                    ) : (
                                      <div className="grid gap-3 pt-4">
                                        {[5000, 10000, 20000].map(amt => (
                                          <Button 
                                            key={amt}
                                            variant="outline"
                                            className="rounded-xl h-12 font-bold text-lg"
                                            onClick={() => handleProjectAction(project.id, 'super', amt)}
                                          >
                                            {amt.toLocaleString()}₮
                                          </Button>
                                        ))}
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>

                                <Dialog>
                                  <DialogTrigger render={
                                    <Button 
                                      variant="default" 
                                      size="sm" 
                                      className="rounded-xl gap-2 text-xs h-9 col-span-1 shadow-md shadow-primary/10"
                                    />
                                  }>
                                    <TrendingUp className="h-3.5 w-3.5" />
                                    {formatNumber(project.investCount)} Invest
                                  </DialogTrigger>
                                  <DialogContent className="rounded-3xl max-w-[320px]">
                                    <DialogHeader>
                                      <DialogTitle>Invest</DialogTitle>
                                      <DialogDescription>Хөрөнгө оруулах дүнгээ сонгоно уу</DialogDescription>
                                    </DialogHeader>
                                    {actionSuccess?.id === project.id && actionSuccess?.type === 'invest' ? (
                                      <div className="py-8 flex flex-col items-center gap-3 text-center">
                                        <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                                          <CheckCircle2 className="h-6 w-6 text-green-500" />
                                        </div>
                                        <p className="font-bold text-lg">Хөрөнгө оруулалт амжилттай!</p>
                                      </div>
                                    ) : (
                                      <div className="grid gap-3 pt-4">
                                        {[500000, 1000000, 2000000].map(amt => (
                                          <Button 
                                            key={amt}
                                            variant="default"
                                            className="rounded-xl h-12 font-bold text-lg"
                                            onClick={() => handleProjectAction(project.id, 'invest', amt)}
                                          >
                                            {amt.toLocaleString()}₮
                                          </Button>
                                        ))}
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'ask' && (
                    <motion.div
                      key="ask"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="max-w-2xl mx-auto space-y-8"
                    >
                      {/* Input Section */}
                      <Card className="border-muted/40 overflow-hidden shadow-sm">
                        <CardContent className="p-0">
                          <div className="px-6 py-4 border-b bg-muted/5 flex flex-col gap-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex gap-2">
                                <Button 
                                  variant={askType === 'free' ? 'default' : 'outline'} 
                                  size="sm" 
                                  className="rounded-full h-8 text-[10px] px-3"
                                  onClick={() => setAskType('free')}
                                  disabled={!canAsk}
                                >
                                  Ask for Help (Free)
                                </Button>
                                <Button 
                                  variant={askType === 'pro' ? 'default' : 'outline'} 
                                  size="sm" 
                                  className="rounded-full h-8 text-[10px] px-3 gap-1"
                                  onClick={() => setAskType('pro')}
                                  disabled={!canAsk}
                                >
                                  Ask for Help (Pro) <Zap className="h-3 w-3" />
                                </Button>
                              </div>
                              {askType === 'pro' && (
                                <div className="flex items-center gap-2 bg-background/50 px-3 py-1 rounded-full border border-primary/10">
                                  <span className="text-[10px] font-bold text-muted-foreground">Дүн:</span>
                                  <input 
                                    type="number" 
                                    value={askProAmount}
                                    onChange={(e) => setAskProAmount(parseInt(e.target.value) || 0)}
                                    className="w-16 bg-transparent text-center text-xs font-bold focus:outline-none"
                                  />
                                  <span className="text-[10px] font-bold text-muted-foreground">₮</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="relative">
                            <textarea 
                              value={askInput}
                              onChange={(e) => setAskInput(e.target.value)}
                              disabled={!canAsk}
                              className="flex min-h-[120px] w-full border-none bg-background px-6 py-6 text-lg ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none disabled:bg-muted/10 disabled:cursor-not-allowed resize-none"
                              placeholder={canAsk ? "Хүсэлтээ энд бичнэ үү..." : "Асуухын тулд эхлээд хэн нэгэнд туслах ёстой."}
                            />
                            {!canAsk && (
                              <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[1px] pointer-events-none">
                                <Badge variant="outline" className="bg-background/80 border-primary/20 text-primary font-bold py-2 px-4 rounded-full shadow-sm">
                                  <Heart className="h-3 w-3 mr-2 fill-current" /> Эхлээд туслаарай
                                </Badge>
                              </div>
                            )}
                          </div>
                          <div className="px-6 py-4 border-t bg-muted/5 flex justify-between items-center">
                            <p className="text-[10px] text-muted-foreground max-w-[200px] leading-tight">
                              {askType === 'free' 
                                ? "Үнэ төлбөргүй хүсэлт 1 хоногийн хугацаатай харагдана." 
                                : "Pro хүсэлт нь төлсөн дүнгээс хамаарч эрэмбэлэгдэнэ."}
                            </p>
                            <Button 
                              onClick={handlePostAsk} 
                              disabled={!canAsk || !askInput.trim()}
                              className="rounded-full px-6 gap-2"
                            >
                              Илгээх <Zap className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>

                      <div className="flex flex-wrap justify-center gap-2 mb-6">
                        <Button 
                          variant={askSort === 'rank' ? 'default' : 'outline'} 
                          size="sm" 
                          className="rounded-full text-[10px] h-7 px-4"
                          onClick={() => setAskSort('rank')}
                        >
                          Rank
                        </Button>
                        <Button 
                          variant={askSort === 'likes' ? 'default' : 'outline'} 
                          size="sm" 
                          className="rounded-full text-[10px] h-7 px-4"
                          onClick={() => setAskSort('likes')}
                        >
                          Most Liked
                        </Button>
                        <Button 
                          variant={askSort === 'support' ? 'default' : 'outline'} 
                          size="sm" 
                          className="rounded-full text-[10px] h-7 px-4"
                          onClick={() => setAskSort('support')}
                        >
                          Most Supported
                        </Button>
                      </div>

                      {/* Requests Feed */}
                      <div className="space-y-6">
                        {sortedRequests.map((req) => (
                          <div key={req.id} className="relative pt-3">
                            {/* Rank Badge - Positioned on the outer corner/edge */}
                            <div className={`absolute -top-2 left-1/2 -translate-x-1/2 z-20 px-4 py-1 rounded-full border-2 text-[10px] font-black uppercase tracking-widest shadow-lg ${RANK_STYLES[req.rank]}`}>
                              {req.rank}
                            </div>

                            <motion.div 
                              initial={false}
                              animate={{ 
                                opacity: 1, 
                                filter: (supportingId === req.id) ? 'blur(12px)' : 'blur(0px)' 
                              }}
                              transition={{ duration: 0.3 }}
                            >
                              <Card className={`relative overflow-hidden transition-all ${supportingId === req.id ? 'scale-[0.98]' : ''} ${req.rank === 'PLATFORM' ? 'border-primary/50 ring-1 ring-primary/20 shadow-primary/10 shadow-xl' : req.isSupported ? 'border-green-500 bg-green-500/5 shadow-sm' : 'border-muted/40'}`}>
                                <CardContent className="p-5 pt-7 space-y-4">
                                  <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-10 w-10 border">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${req.userHandle}`} />
                                        <AvatarFallback>{req.userName.charAt(0)}</AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="flex items-center gap-2">
                                          <span className="font-bold text-sm">{req.userName}</span>
                                          <span className="text-xs text-muted-foreground">{req.userHandle}</span>
                                          {req.type === 'pro' && (
                                            <Badge variant="outline" className="h-4 text-[8px] px-1.5 border-primary/30 text-primary font-bold bg-primary/5">
                                              PRO
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <p className="text-sm leading-relaxed text-foreground/90">
                                    {req.description}
                                  </p>

                                  <div className="flex items-center justify-between pt-2 border-t border-muted/20">
                                    <div className="flex items-center gap-3">
                                      <div className="flex items-center gap-1">
                                        <Button 
                                          variant="ghost" 
                                          size="icon" 
                                          className={`h-8 w-8 rounded-full ${req.userVote === 'like' ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-primary'}`}
                                          onClick={() => handleLike(req.id)}
                                        >
                                          <TrendingUp className="h-4 w-4" />
                                        </Button>
                                        <span className="text-[10px] font-bold text-muted-foreground">{formatNumber(req.likes)}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Button 
                                          variant="ghost" 
                                          size="icon" 
                                          className={`h-8 w-8 rounded-full ${req.userVote === 'dislike' ? 'text-destructive bg-destructive/10' : 'text-muted-foreground hover:text-destructive'}`}
                                          onClick={() => handleDislike(req.id)}
                                        >
                                          <TrendingUp className="h-4 w-4 rotate-180" />
                                        </Button>
                                        <span className="text-[10px] font-bold text-muted-foreground">{formatNumber(req.dislikes)}</span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                      <div className="flex items-center gap-1">
                                        <span className="text-[10px] font-bold text-green-600">{formatNumber(req.supportedCount)}</span>
                                        <Dialog>
                                          <DialogTrigger render={
                                            <Button 
                                              variant="ghost" 
                                              size="icon" 
                                              className="h-9 w-9 rounded-full bg-green-500/5 text-green-600 hover:bg-green-500/10"
                                            >
                                              <User className="h-4 w-4" />
                                            </Button>
                                          } />
                                          <DialogContent className="rounded-3xl max-w-md">
                                            <DialogHeader>
                                              <DialogTitle className="flex items-center gap-2">
                                                <User className="h-5 w-5 text-green-600" /> Дэмжигчид
                                              </DialogTitle>
                                              <DialogDescription>
                                                Энэхүү хүсэлтийг дэмжсэн хэрэглэгчдийн жагсаалт
                                              </DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-6 py-4">
                                              {/* Leaderboard Section */}
                                              {req.supports && req.supports.length > 0 && (
                                                <div className="space-y-3">
                                                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Топ Дэмжигчид</h4>
                                                  <div className="grid grid-cols-3 gap-2">
                                                    {[...req.supports]
                                                      .sort((a, b) => b.amount - a.amount)
                                                      .slice(0, 3)
                                                      .map((sup, idx) => (
                                                        <div key={idx} className="bg-muted/30 p-3 rounded-2xl flex flex-col items-center text-center relative border border-primary/5">
                                                          <div className={`absolute -top-2 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shadow-sm ${
                                                            idx === 0 ? 'bg-amber-400 text-amber-950' : 
                                                            idx === 1 ? 'bg-slate-300 text-slate-900' : 
                                                            'bg-orange-400 text-orange-950'
                                                          }`}>
                                                            {idx + 1}
                                                          </div>
                                                          <Avatar className="h-10 w-10 mb-2 border-2 border-background">
                                                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${sup.userHandle}`} />
                                                            <AvatarFallback>{sup.userName.charAt(0)}</AvatarFallback>
                                                          </Avatar>
                                                          <span className="text-[10px] font-bold truncate w-full">{sup.userName}</span>
                                                          <span className="text-[10px] text-primary font-black">{formatNumber(sup.amount)}₮</span>
                                                        </div>
                                                      ))}
                                                  </div>
                                                </div>
                                              )}

                                              {/* Full List Section */}
                                              <div className="space-y-3">
                                                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Бүх Дэмжигчид</h4>
                                                <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                                  {req.supports && req.supports.length > 0 ? (
                                                    [...req.supports]
                                                      .sort((a, b) => b.timestamp - a.timestamp)
                                                      .map((sup, idx) => (
                                                        <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-transparent hover:border-primary/10 transition-colors">
                                                          <div className="flex items-center gap-3">
                                                            <Avatar className="h-8 w-8 border">
                                                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${sup.userHandle}`} />
                                                              <AvatarFallback>{sup.userName.charAt(0)}</AvatarFallback>
                                                            </Avatar>
                                                            <div className="flex flex-col">
                                                              <span className="text-xs font-bold">{sup.userName}</span>
                                                              <span className="text-[10px] text-muted-foreground">{new Date(sup.timestamp).toLocaleDateString()}</span>
                                                            </div>
                                                          </div>
                                                          <div className="text-right">
                                                            <span className="text-xs font-black text-primary">{formatNumber(sup.amount)}₮</span>
                                                          </div>
                                                        </div>
                                                      ))
                                                  ) : (
                                                    <div className="text-center py-8 text-muted-foreground text-xs italic">
                                                      Одоогоор дэмжигч байхгүй байна.
                                                    </div>
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          </DialogContent>
                                        </Dialog>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <span className="text-[10px] font-bold text-red-600">{formatNumber(req.superSupportCount)}</span>
                                        <Button 
                                          variant="ghost" 
                                          size="icon" 
                                          disabled={(req.rank !== 'PLATFORM' && req.isSupported) || supportingId === req.id}
                                          className={`h-9 w-9 rounded-full ${(req.rank !== 'PLATFORM' && req.isSupported) ? 'bg-muted text-muted-foreground' : 'bg-red-500/10 text-red-600 hover:bg-red-500/20'}`}
                                          onClick={() => handleGiveSupport(req.id)}
                                        >
                                          <Heart className="h-4 w-4 fill-current" />
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </motion.div>

                            {/* Support Confirmation Overlay */}
                            <AnimatePresence>
                              {supportingId === req.id && (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center rounded-xl"
                                >
                                  <div className="bg-background/80 p-6 rounded-2xl shadow-2xl border border-primary/10 backdrop-blur-sm">
                                    {supportStep === 'amount' ? (
                                      (() => {
                                        const currentReq = requests.find(r => r.id === supportingId);
                                        const isPlatformSup = currentReq?.rank === 'PLATFORM';
                                        if (!isPlatformSup && mvpRights <= 0) {
                                          return (
                                            <div className="space-y-4">
                                              <div className="space-y-1">
                                                <p className="font-bold text-lg">Энэ хэрэглэгчийн эрх нь 0₮ байна.</p>
                                                <p className="text-destructive font-medium">Боломжгүй.</p>
                                              </div>
                                              <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="rounded-full w-full"
                                                onClick={() => setSupportingId(null)}
                                              >
                                                Хаах
                                              </Button>
                                            </div>
                                          );
                                        }
                                        return null;
                                      })() || (
                                        <div className="space-y-4">
                                          <div className="space-y-1">
                                            <p className="font-bold text-lg leading-tight">
                                              {(() => {
                                                const currentReq = requests.find(r => r.id === supportingId);
                                                return currentReq?.rank === 'PLATFORM' ? 'Платформд дэмжлэг үзүүлэх' : `Таны эрх: ${mvpRights.toLocaleString()}₮`;
                                              })()}
                                            </p>
                                            <p className="text-muted-foreground text-xs">Шилжүүлэх дүнгээ оруулна уу:</p>
                                          </div>
                                          <div className="space-y-3">
                                            <div className="relative">
                                              <input 
                                                type="number" 
                                                value={supportAmount}
                                                onChange={(e) => {
                                                  const val = parseInt(e.target.value) || 0;
                                                  const currentReq = requests.find(r => r.id === supportingId);
                                                  const isPlatformSup = currentReq?.rank === 'PLATFORM';
                                                  setSupportAmount(isPlatformSup ? val : Math.min(val, mvpRights));
                                                }}
                                                className="w-full rounded-xl border border-primary/20 bg-background px-4 py-2 text-center text-lg font-bold focus:ring-2 focus:ring-primary outline-none"
                                              />
                                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₮</span>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                              <Button 
                                                size="sm" 
                                                disabled={supportAmount <= 0}
                                                className="rounded-full gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 w-full"
                                                onClick={() => setSupportStep('bank')}
                                              >
                                                Дараах <ChevronRight className="h-3 w-3" />
                                              </Button>
                                              <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="rounded-full w-full"
                                                onClick={() => setSupportingId(null)}
                                              >
                                                Болих
                                              </Button>
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    ) : supportStep === 'bank' ? (
                                      <div className="space-y-4">
                                        <div className="space-y-1">
                                          <p className="font-bold text-lg leading-tight">Банкаа сонгоно уу</p>
                                          <p className="text-muted-foreground text-xs">Данснаасаа шилжүүлэх банк:</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                          {BANKS.map((bank) => (
                                            <Button
                                              key={bank.id}
                                              variant={selectedBank === bank.id ? 'default' : 'outline'}
                                              className={`h-auto py-3 flex flex-col gap-1 rounded-xl transition-all ${selectedBank === bank.id ? bank.color : ''}`}
                                              onClick={() => setSelectedBank(bank.id)}
                                            >
                                              <span className="text-[10px] font-bold">{bank.name}</span>
                                            </Button>
                                          ))}
                                        </div>
                                        <div className="flex flex-col gap-2 pt-2">
                                          <Button 
                                            size="sm" 
                                            disabled={!selectedBank}
                                            className="rounded-full gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 w-full"
                                            onClick={() => confirmSupport(req.id)}
                                          >
                                            <Zap className="h-3 w-3" /> Шилжүүлэх
                                          </Button>
                                          <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="rounded-full w-full"
                                            onClick={() => setSupportStep('amount')}
                                          >
                                            Буцах
                                          </Button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="space-y-4 py-4">
                                        <div className="h-12 w-12 bg-green-500/20 text-green-600 rounded-full flex items-center justify-center mx-auto">
                                          <CheckCircle2 className="h-6 w-6" />
                                        </div>
                                        <div className="space-y-1">
                                          <p className="font-bold text-lg leading-tight">Амжилттай!</p>
                                          <p className="text-muted-foreground text-xs">Дэмжлэг амжилттай илгээгдлээ.</p>
                                        </div>
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          className="rounded-full w-full"
                                          onClick={() => setSupportingId(null)}
                                        >
                                          Хаах
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'volunteer' && (
                    <motion.div
                      key="volunteer"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6"
                    >
                      <div className="relative">
                        <motion.div 
                          animate={{ 
                            rotate: [0, 10, -10, 10, 0],
                            scale: [1, 1.1, 1]
                          }}
                          transition={{ 
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                          className="h-24 w-24 rounded-3xl bg-primary/10 flex items-center justify-center text-primary"
                        >
                          <Heart className="h-12 w-12 fill-current" />
                        </motion.div>
                        <Badge className="absolute -top-2 -right-2 bg-amber-500 border-none shadow-lg">Soon</Badge>
                      </div>
                      
                      <div className="space-y-2 max-w-sm">
                        <h2 className="text-3xl font-bold tracking-tight">Volunteer Work</h2>
                        <p className="text-muted-foreground">
                          Сайн дурын ажил, нийгмийн хариуцлагын хэсэг тун удахгүй нээгдэнэ. Бид илүү утга учиртай өөрчлөлтийг хамтдаа бүтээх болно.
                        </p>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button variant="outline" className="rounded-full px-8" onClick={() => setActiveTab('projects')}>
                          Төслүүд үзэх
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>

              {/* Bottom Navigation */}
              <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 pointer-events-none">
                <motion.nav 
                  initial={{ y: 100 }}
                  animate={{ y: 0 }}
                  className="pointer-events-auto flex items-center gap-1 rounded-full border bg-background/80 p-2 shadow-2xl backdrop-blur-xl"
                >
                  <button
                    onClick={() => setActiveTab('projects')}
                    className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                      activeTab === 'projects' ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    {activeTab === 'projects' && (
                      <motion.div
                        layoutId="active-pill"
                        className="absolute inset-0 rounded-full bg-primary/10"
                        transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
                      />
                    )}
                    <LayoutGrid className="relative h-6 w-6" />
                  </button>

                  <button
                    onClick={() => setActiveTab('ask')}
                    className={`relative flex h-12 px-6 items-center justify-center rounded-full transition-colors font-medium ${
                      activeTab === 'ask' ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    {activeTab === 'ask' && (
                      <motion.div
                        layoutId="active-pill"
                        className="absolute inset-0 rounded-full bg-primary/10"
                        transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
                      />
                    )}
                    <span className="relative">Ask</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('volunteer')}
                    className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                      activeTab === 'volunteer' ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    {activeTab === 'volunteer' && (
                      <motion.div
                        layoutId="active-pill"
                        className="absolute inset-0 rounded-full bg-primary/10"
                        transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
                      />
                    )}
                    <Heart className="relative h-6 w-6" />
                  </button>
                </motion.nav>
              </div>
            </motion.div>
          ) : view === 'create-project' ? (
            <motion.div
              key="create-project"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="min-h-screen bg-background"
            >
              <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
                <div className="container mx-auto flex h-16 items-center px-4">
                  <Button variant="ghost" size="icon" className="rounded-full mr-4" onClick={() => setView('home')}>
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <span className="font-bold">Шинэ Төсөл Оруулах</span>
                </div>
              </header>

              <main className="container mx-auto max-w-2xl px-4 py-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold tracking-tight">Төслийн мэдээлэл</h2>
                    <p className="text-muted-foreground">Төслийнхөө мэдээллийг үнэн зөв бөглөж нийтэлнэ үү.</p>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Төсөл нэр</label>
                      <input 
                        className="w-full bg-muted/50 border-muted/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        placeholder='Жишээ нь "Үнэлгээний Нэгдсэн Систем" Платформ'
                        value={newProject.name}
                        onChange={e => setNewProject({...newProject, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Төсөл төсөв (₮)</label>
                      <input 
                        type="number"
                        className="w-full bg-muted/50 border-muted/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        placeholder='Жишээ нь "100,000,000"'
                        value={newProject.budget}
                        onChange={e => setNewProject({...newProject, budget: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Төсөл сайт</label>
                    <input 
                      className="w-full bg-muted/50 border-muted/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      placeholder="Жишээ нь www.uns.mn"
                      value={newProject.website}
                      onChange={e => setNewProject({...newProject, website: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Төсөл танилцуулга</label>
                    <textarea 
                      className="w-full bg-muted/50 border-muted/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all min-h-[150px] resize-none"
                      placeholder="Төслийнхөө талаар дэлгэрэнгүй бичнэ үү..."
                      value={newProject.description}
                      onChange={e => setNewProject({...newProject, description: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Төслийн зураг</label>
                    <div className="flex flex-col gap-3">
                      {newProject.image ? (
                        <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-muted/40 shadow-lg">
                          <img 
                            src={newProject.image} 
                            alt="Preview" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <Button 
                            variant="destructive" 
                            size="icon-sm" 
                            className="absolute top-4 right-4 rounded-full shadow-lg"
                            onClick={() => setNewProject({...newProject, image: ''})}
                          >
                            <Plus className="h-4 w-4 rotate-45" />
                          </Button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-muted/40 rounded-2xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Camera className="w-12 h-12 text-muted-foreground group-hover:text-primary transition-colors mb-3" />
                            <p className="text-base font-medium text-muted-foreground group-hover:text-primary transition-colors">Зураг сонгох</p>
                            <p className="text-sm text-muted-foreground/60 mt-1">PNG, JPG (Max 2MB)</p>
                          </div>
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleProjectImageUpload}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div className="pt-6">
                    <Button 
                      className="w-full rounded-2xl h-14 font-bold text-xl shadow-xl shadow-primary/20 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                      onClick={handleAddProject}
                    >
                      Төсөл Нийтлэх
                    </Button>
                  </div>
                </div>
              </main>
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="min-h-screen bg-background"
            >
              <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
                <div className="container mx-auto flex h-16 items-center px-4">
                  <Button variant="ghost" size="icon" className="rounded-full mr-4" onClick={() => setView('home')}>
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <span className="font-bold">Profile</span>
                </div>
              </header>

              <div className="max-w-4xl mx-auto">
                <div className="relative h-64 w-full bg-muted">
                  <img 
                    src={currentUser?.coverImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"} 
                    alt="Cover"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                </div>
                
                <div className="px-6 pb-12 relative">
                  <div className="flex justify-between items-end -mt-16 mb-6">
                    <Avatar className="h-32 w-32 border-8 border-background shadow-2xl">
                      <AvatarImage src={currentUser?.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.username}`} />
                      <AvatarFallback>{currentUser?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button variant="outline" size="sm" className="rounded-full gap-2 border-muted/40" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" /> Гарах
                    </Button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-3xl font-bold">{currentUser?.name}</h2>
                        <Badge className={`${RANK_STYLES[userRank]} border-none shadow-sm`}>{userRank}</Badge>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-none">MVP</Badge>
                      </div>
                      <p className="text-muted-foreground text-lg">@{currentUser?.username}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {currentUser?.phone}</span>
                        <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {currentUser?.email}</span>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      {isSupportedByMe ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="secondary" className="rounded-full gap-2 bg-primary/10 text-primary border-primary/20 flex-1 sm:flex-none" />}>
                            <CheckCircle2 className="h-4 w-4" /> Supported <MoreHorizontal className="h-3 w-3" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={handleUnsupport}>
                              Unsupport
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Button variant="outline" className="rounded-full gap-2 flex-1 sm:flex-none" onClick={handleSupport}>
                          <Heart className="h-4 w-4" /> Support
                        </Button>
                      )}
                      
                      <Dialog onOpenChange={(open) => {
                        if (open) {
                          setSupportStep('amount');
                          setSelectedBank(null);
                        }
                      }}>
                        <DialogTrigger render={<Button className="rounded-full gap-2 flex-1 sm:flex-none" />}>
                          <Zap className="h-4 w-4" /> Super Support
                        </DialogTrigger>
                        <DialogContent className="rounded-3xl max-w-sm">
                          <DialogHeader>
                            <DialogTitle>Super Support</DialogTitle>
                            <DialogDescription>
                              {supportStep === 'amount' ? 'Дэмжлэг үзүүлэх дүнгээ оруулна уу.' : 'Банкаа сонгоно уу.'}
                            </DialogDescription>
                          </DialogHeader>
                          
                          {supportStep === 'amount' ? (
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-2 gap-2">
                                {[1000, 5000, 10000, 50000].map((amt) => (
                                  <Button 
                                    key={amt} 
                                    variant="outline" 
                                    className="rounded-xl font-bold"
                                    onClick={() => handleSuperSupport(amt)}
                                  >
                                    {amt.toLocaleString()}₮
                                  </Button>
                                ))}
                              </div>
                              <div className="relative">
                                <input 
                                  type="number" 
                                  placeholder="Өөр дүн..." 
                                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      const val = parseInt((e.target as HTMLInputElement).value);
                                      if (val > 0) handleSuperSupport(val);
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          ) : supportStep === 'bank' ? (
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-2 gap-2">
                                {BANKS.map((bank) => (
                                  <Button
                                    key={bank.id}
                                    variant={selectedBank === bank.id ? 'default' : 'outline'}
                                    className={`h-auto py-4 flex flex-col gap-1 rounded-xl transition-all ${selectedBank === bank.id ? bank.color : ''}`}
                                    onClick={() => setSelectedBank(bank.id)}
                                  >
                                    <span className="text-xs font-bold">{bank.name}</span>
                                  </Button>
                                ))}
                              </div>
                              <div className="flex flex-col gap-2 mt-2">
                                <Button 
                                  disabled={!selectedBank}
                                  className="rounded-full gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 w-full"
                                  onClick={confirmProfileSuperSupport}
                                >
                                  <Zap className="h-4 w-4" /> Шилжүүлэх
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  className="rounded-full w-full"
                                  onClick={() => setSupportStep('amount')}
                                >
                                  Буцах
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="py-8 text-center space-y-4">
                              <div className="h-16 w-16 bg-green-500/20 text-green-600 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 className="h-8 w-8" />
                              </div>
                              <div className="space-y-1">
                                <p className="font-bold text-xl">Амжилттай!</p>
                                <p className="text-muted-foreground text-sm">Дэмжлэг амжилттай илгээгдлээ.</p>
                              </div>
                              <DialogTrigger render={<Button className="rounded-full w-full" />}>
                                Хаах
                              </DialogTrigger>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-6 mb-10">
                    <div className="text-center p-3 sm:p-6 rounded-2xl sm:rounded-3xl bg-muted/30 border border-muted/20">
                      <p className="text-xl sm:text-3xl font-bold">{formatNumber(stats.supporters)}</p>
                      <p className="text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-muted-foreground mt-1 whitespace-nowrap">Supporters</p>
                    </div>
                    <div className="text-center p-3 sm:p-6 rounded-2xl sm:rounded-3xl bg-muted/30 border border-muted/20">
                      <p className="text-xl sm:text-3xl font-bold">{formatNumber(stats.superSupport)}</p>
                      <p className="text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-muted-foreground mt-1 whitespace-nowrap">Super Support</p>
                    </div>
                    <div className="text-center p-3 sm:p-6 rounded-2xl sm:rounded-3xl bg-muted/30 border border-muted/20">
                      <p className="text-xl sm:text-3xl font-bold">{formatNumber(stats.supported)}</p>
                      <p className="text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-muted-foreground mt-1 whitespace-nowrap">Supported</p>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <Card className="border-muted/40 bg-primary/5 rounded-3xl overflow-hidden">
                      <CardContent className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-primary">
                            <ShieldCheck className="h-5 w-5" />
                            <span className="text-lg font-bold">MVP Эрх</span>
                          </div>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-4 w-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs p-4 rounded-xl">
                              <p>Бусдад туслах, дэмжих замаар эрхээ нэмэгдүүлнэ.</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-bold">{(mvpRights || 0).toLocaleString()}₮</span>
                          <span className="text-sm text-muted-foreground">Эрхтэй</span>
                        </div>
                        <Dialog>
                          <DialogTrigger render={<Button variant="link" className="p-0 h-auto text-sm text-primary font-bold gap-1" />}>
                            Upgrade <ArrowUpRight className="h-4 w-4" />
                          </DialogTrigger>
                          <DialogContent className="rounded-3xl max-w-md">
                            <DialogHeader>
                              <DialogTitle className="text-2xl">MVP Эрхээ нэмэх</DialogTitle>
                              <DialogDescription>
                                Дараах үйлдлүүдийг хийснээр таны MVP эрх нэмэгдэх болно.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              {[
                                { label: 'Бусдад туслах', reward: 100, icon: Heart, type: 'help' as const },
                                { label: 'Дэмжлэг үзүүлэх', reward: 100, icon: Zap, type: 'support' as const },
                                { label: 'Хөрөнгө оруулалт', reward: 1000, icon: TrendingUp, type: 'invest' as const },
                                { label: 'Найз урих', reward: 10, icon: User, type: 'invite' as const },
                              ].map((item) => (
                                <Button 
                                  key={item.label} 
                                  variant="outline" 
                                  className="h-auto p-4 justify-between rounded-2xl border-muted/40 hover:border-primary/50 transition-all"
                                  onClick={() => handleHelpOthers(item.type)}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                      <item.icon className="h-5 w-5" />
                                    </div>
                                    <div className="text-left">
                                      <p className="font-bold">{item.label}</p>
                                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Идэвхжүүлэх</p>
                                    </div>
                                  </div>
                                  <span className="text-lg font-bold text-primary">+{item.reward}₮</span>
                                </Button>
                              ))}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </CardContent>
                    </Card>

                    <Card className="border-muted/40 rounded-3xl overflow-hidden">
                      <CardContent className="p-6 space-y-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <TrendingUp className="h-5 w-5" />
                          <span className="text-lg font-medium">MVP Average</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-bold">{(mvpAverage || 0).toLocaleString()}₮</span>
                          <span className="text-sm text-muted-foreground">- {supportHistory.length} Хүн</span>
                        </div>
                        <p className="text-xs text-muted-foreground italic">
                          Дэмжлэг үзүүлсэн хүмүүсийн дундаж дүн
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="border-muted/40 rounded-3xl overflow-hidden">
                      <CardContent className="p-6 space-y-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <UserPlus className="h-5 w-5" />
                          <span className="text-lg font-bold">Урилгын код</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-bold">{currentUser?.phone}</span>
                        </div>
                        <p className="text-xs text-muted-foreground italic">
                          Найзаа урьж бонус аваарай
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="border-muted/40 rounded-3xl overflow-hidden">
                      <CardContent className="p-6 space-y-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Star className="h-5 w-5" />
                          <span className="text-lg font-bold">Сонгууль</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-bold">{stats.votes || 0}</span>
                            <span className="text-sm text-muted-foreground">Vote</span>
                          </div>
                          <Button 
                            size="sm" 
                            className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 border-none px-6"
                            onClick={handleVote}
                          >
                            Vote
                          </Button>
                        </div>
                        <Dialog open={electionDialogOpen} onOpenChange={setElectionDialogOpen}>
                          <DialogTrigger render={<Button variant="link" className="p-0 h-auto text-sm text-primary font-bold gap-1" />}>
                            Requirements <ArrowUpRight className="h-4 w-4" />
                          </DialogTrigger>
                          <DialogContent className="rounded-3xl max-w-md">
                            <DialogHeader>
                              <DialogTitle className="text-2xl font-bold">Сонгуульд орох эрх авах</DialogTitle>
                              <DialogDescription>
                                Дараах шаардлагуудыг хангаснаар та сонгуульд нэр дэвших эрхтэй болно.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-6 space-y-6">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-2xl border border-muted/40 bg-muted/5">
                                  <div className="flex items-center gap-3">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${stats.socialWorks >= 1 ? 'bg-green-500/20 text-green-600' : 'bg-muted text-muted-foreground'}`}>
                                      <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <span className="font-medium">1 Нийгмийн ажил</span>
                                  </div>
                                  <span className="text-sm font-bold">{stats.socialWorks}/1</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-2xl border border-muted/40 bg-muted/5">
                                  <div className="flex items-center gap-3">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${stats.projectsDone >= 3 ? 'bg-green-500/20 text-green-600' : 'bg-muted text-muted-foreground'}`}>
                                      <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <span className="font-medium">3 Төсөл амжилттай</span>
                                  </div>
                                  <span className="text-sm font-bold">{stats.projectsDone}/3</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-2xl border border-muted/40 bg-muted/5">
                                  <div className="flex items-center gap-3">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${stats.helpedCount >= 100 ? 'bg-green-500/20 text-green-600' : 'bg-muted text-muted-foreground'}`}>
                                      <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <span className="font-medium">100 Хүн тусалсан</span>
                                  </div>
                                  <span className="text-sm font-bold">{stats.helpedCount}/100</span>
                                </div>
                              </div>

                              <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                  <span className="w-full border-t border-muted/40" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                  <span className="bg-background px-2 text-muted-foreground font-bold">Эсвэл</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between p-4 rounded-2xl border border-primary/20 bg-primary/5">
                                <div className="flex items-center gap-3">
                                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${stats.supporters >= 100000 ? 'bg-amber-500/20 text-amber-600' : 'bg-muted text-muted-foreground'}`}>
                                    <Star className="h-4 w-4" />
                                  </div>
                                  <span className="font-bold text-primary">100,000 Supporters</span>
                                </div>
                                <span className="text-sm font-bold text-primary">{formatNumber(stats.supporters)}/100,000</span>
                              </div>

                              <Button 
                                className="w-full h-12 rounded-xl font-bold text-lg shadow-lg shadow-primary/20"
                                disabled={!( (stats.socialWorks >= 1 && stats.projectsDone >= 3 && stats.helpedCount >= 100) || stats.supporters >= 100000 )}
                              >
                                Эрх авах
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="mt-12 space-y-6">
                    <h3 className="text-lg font-bold uppercase tracking-wider flex items-center gap-3">
                      <Plus className="h-5 w-5 text-primary" /> Эрхээ хэрхэн нэмэх вэ?
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { label: 'Нэг тус бүрт', value: '+100₮', desc: 'Бусдад туслах бүрт' },
                        { label: 'Нэг дэмжлэг бүрт', value: '+100₮', desc: 'Бусдыг дэмжих бүрт' },
                        { label: 'Хөрөнгө оруулалт', value: '+1,000₮', desc: 'Төсөлд хөрөнгө оруулах' },
                        { label: 'Найз урих', value: '+10₮', desc: 'Амжилттай урилга бүрт' },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between p-5 rounded-2xl border border-muted/40 bg-muted/5">
                          <div className="space-y-1">
                            <span className="text-sm font-bold block">{item.label}</span>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{item.desc}</span>
                          </div>
                          <span className="text-lg font-bold text-primary">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Dialog open={pricingOpen} onOpenChange={setPricingOpen}>
          <DialogContent className="max-w-4xl rounded-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-primary" /> Membership Pricing
              </DialogTitle>
              <DialogDescription>
                Багцаа сонгон хүсэлтийн жагсаалтад дээгүүр байрлаарай.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-6">
              {[
                { rank: 'Basic', price: 'Free', color: RANK_STYLES['Basic'] },
                { rank: 'Bronze', price: '1,000₮', color: RANK_STYLES['Bronze'] },
                { rank: 'Silver', price: '2,000₮', color: RANK_STYLES['Silver'] },
                { rank: 'Gold', price: '3,000₮', color: RANK_STYLES['Gold'] },
                { rank: 'Diamond', price: '4,000₮', color: RANK_STYLES['Diamond'] },
                { rank: 'VIP', price: '5,000₮', color: RANK_STYLES['VIP'] },
              ].map((pkg) => (
                <Card 
                  key={pkg.rank} 
                  className={`relative overflow-hidden cursor-pointer transition-all hover:scale-[1.02] ${userRank === pkg.rank ? 'ring-2 ring-primary bg-primary/5' : 'border-muted/40'}`}
                  onClick={() => {
                    if (currentUser) {
                      const updatedUser = { ...currentUser, rank: pkg.rank as Rank };
                      setCurrentUser(updatedUser);
                      localStorage.setItem('mvp_user', JSON.stringify(updatedUser));
                    }
                    setPricingOpen(false);
                  }}
                >
                  <CardHeader className="p-4 pb-2">
                    <Badge className={`${pkg.color} w-fit border-none`}>{pkg.rank}</Badge>
                    <CardTitle className="text-xl mt-2">{pkg.price}</CardTitle>
                    <CardDescription className="text-[10px]">Monthly Subscription</CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <p className="text-[10px] text-muted-foreground">
                      {pkg.rank === 'Basic' ? 'Standard visibility' : `Higher priority in 'Ask' feed`}
                    </p>
                  </CardContent>
                  {userRank === pkg.rank && (
                    <div className="absolute top-2 right-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        {/* Admin Floating Circle */}
        <motion.div 
          drag
          dragMomentum={false}
          className="fixed bottom-8 right-8 z-[100] cursor-move"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <Dialog open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
            <DialogTrigger render={
              <Button size="icon" className="h-14 w-14 rounded-full shadow-2xl bg-black border-2 border-white/20 hover:scale-110 transition-transform">
                <ShieldCheck className="h-6 w-6 text-white" />
              </Button>
            } />
            <DialogContent className="rounded-3xl max-w-sm">
              <DialogHeader>
                <DialogTitle>{isAdminLoggedIn ? 'Admin Dashboard' : 'Admin Login'}</DialogTitle>
                <DialogDescription>
                  {isAdminLoggedIn ? 'Create platform-wide announcements.' : 'Enter credentials to access admin features.'}
                </DialogDescription>
              </DialogHeader>

              {!isAdminLoggedIn ? (
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Email</label>
                    <input 
                      type="email" 
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full bg-muted/50 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="admin@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Password</label>
                    <input 
                      type="password" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-muted/50 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="••••••••"
                    />
                  </div>
                  {adminError && <p className="text-xs text-destructive font-medium">{adminError}</p>}
                  <Button className="w-full rounded-xl" onClick={handleAdminLogin}>Login</Button>
                </div>
              ) : (
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Platform Request Content</label>
                    <textarea 
                      value={platformInput}
                      onChange={(e) => setPlatformInput(e.target.value)}
                      className="w-full bg-muted/50 border rounded-xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[100px] resize-none"
                      placeholder="Enter platform announcement..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setIsAdminLoggedIn(false)}>Logout</Button>
                    <Button className="flex-1 rounded-xl" onClick={handlePostPlatform}>Post as PLATFORM</Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </motion.div>
      </div>
    </TooltipProvider>
  );
}
