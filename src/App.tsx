import React, { useState, useEffect } from "react";
import { 
  Users, 
  DoorOpen, 
  UserPlus, 
  Contact, 
  BarChart3, 
  History, 
  Send, 
  LogOut, 
  Plus, 
  Phone, 
  Calendar, 
  DollarSign, 
  ChevronRight, 
  Edit3, 
  CheckCircle2, 
  XCircle,
  Clock,
  UserCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// --- Types ---
type Role = "ega" | "kassir";

interface User {
  id: number;
  name: string;
  password?: string;
  role: Role;
}

interface Room {
  id: number;
  room_number: string;
  price: number;
  customer_count: number;
}

interface Customer {
  id: number;
  room_id: number;
  room_number?: string;
  room_price?: number;
  name: string;
  phone: string;
  arrival_date: string;
  kitchen_debt: number;
  last_modified_by: string;
}

interface Payment {
  id: number;
  customer_id: number;
  amount: number;
  type: "room" | "kitchen";
  date: string;
  recorded_by: string;
}

interface Employee {
  id: number;
  name: string;
  phone: string;
  start_date: string;
  salary: number;
  status: "active" | "resigned";
  last_modified_by: string;
}

interface HistoryItem {
  id: number;
  room_number: string;
  customer_name: string;
  phone: string;
  arrival_date: string;
  departure_date: string;
  total_paid: number;
  recorded_by: string;
}

interface AuditLog {
  id: number;
  action: string;
  table_name: string;
  record_id: number;
  user_name: string;
  timestamp: string;
}

// --- Utils ---
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS", maximumFractionDigits: 0 }).format(amount);
};

const calculateDays = (arrivalDate: string) => {
  const arrival = new Date(arrivalDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - arrival.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 1;
};

// --- Components ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("xonalar");
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginName, setLoginName] = useState("");
  const [loginPass, setLoginPass] = useState("");

  useEffect(() => {
    if (currentUser) {
      fetchData();
    } else {
      fetch("/api/users")
        .then(res => res.json())
        .then(data => setUsers(data));
    }
  }, [currentUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rRes, eRes, hRes, aRes] = await Promise.all([
        fetch("/api/rooms"),
        fetch("/api/employees"),
        fetch("/api/history"),
        fetch("/api/audit")
      ]);
      setRooms(await rRes.json());
      setEmployees(await eRes.json());
      setHistory(await hRes.json());
      setAuditLogs(await aRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: loginName, password: loginPass })
    });
    const data = await res.json();
    if (data.success) {
      setCurrentUser(data.user);
      if (data.user.role === "kassir") setActiveTab("xonalar");
    } else {
      alert(data.message);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-neutral-200"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-200">
              <DoorOpen className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-neutral-800">Mehmonxona Kassa</h1>
            <p className="text-neutral-500 text-sm">Tizimga kirish uchun ma'lumotlarni tanlang</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Foydalanuvchi</label>
              <select 
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all appearance-none"
                required
              >
                <option value="">Tanlang...</option>
                {users.map(u => <option key={u.id} value={u.name}>{u.name} ({u.role === 'ega' ? 'Ega' : 'Kassir'})</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Parol</label>
              <input 
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                required
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 transition-all active:scale-95"
            >
              Kirish
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex font-sans text-neutral-800">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3 border-bottom border-neutral-100">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md">
            <DoorOpen className="text-white w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-sm leading-tight">Mehmonxona</h2>
            <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Boshqaruv Paneli</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {currentUser.role === "ega" && (
            <SidebarItem 
              icon={<Users size={20} />} 
              label="Foydalanuvchilar" 
              active={activeTab === "foydalanuvchilar"} 
              onClick={() => setActiveTab("foydalanuvchilar")} 
            />
          )}
          <SidebarItem 
            icon={<DoorOpen size={20} />} 
            label="Xonalar" 
            active={activeTab === "xonalar"} 
            onClick={() => setActiveTab("xonalar")} 
          />
          <SidebarItem 
            icon={<UserPlus size={20} />} 
            label="Mijozlar" 
            active={activeTab === "mijozlar"} 
            onClick={() => setActiveTab("mijozlar")} 
          />
          {currentUser.role === "ega" && (
            <>
              <SidebarItem 
                icon={<Contact size={20} />} 
                label="Xodimlar" 
                active={activeTab === "xodimlar"} 
                onClick={() => setActiveTab("xodimlar")} 
              />
              <SidebarItem 
                icon={<BarChart3 size={20} />} 
                label="Hisobot" 
                active={activeTab === "hisobot"} 
                onClick={() => setActiveTab("hisobot")} 
              />
            </>
          )}
          <SidebarItem 
            icon={<History size={20} />} 
            label="Tarix" 
            active={activeTab === "tarix"} 
            onClick={() => setActiveTab("tarix")} 
          />
          {currentUser.role === "ega" && (
            <SidebarItem 
              icon={<Send size={20} />} 
              label="Telegram" 
              active={activeTab === "telegram"} 
              onClick={() => setActiveTab("telegram")} 
            />
          )}
        </nav>

        <div className="p-4 border-t border-neutral-100">
          <div className="bg-neutral-50 rounded-2xl p-4 flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-neutral-200 shadow-sm">
              <UserCircle className="text-neutral-400" />
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-xs truncate">{currentUser.name}</p>
              <p className="text-[10px] text-neutral-400 uppercase font-bold">{currentUser.role === 'ega' ? 'Ega' : 'Kassir'}</p>
            </div>
          </div>
          <button 
            onClick={() => setCurrentUser(null)}
            className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 py-3 rounded-xl transition-all font-bold text-sm"
          >
            <LogOut size={18} />
            Chiqish
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 capitalize">{activeTab}</h1>
            <p className="text-neutral-500">Tizimdagi barcha ma'lumotlarni boshqarish</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Bugungi sana</p>
            <p className="text-lg font-bold text-neutral-800">{new Date().toLocaleDateString('uz-UZ')}</p>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "foydalanuvchilar" && <UsersSection currentUser={currentUser} />}
            {activeTab === "xonalar" && <RoomsSection currentUser={currentUser} onRefresh={fetchData} rooms={rooms} />}
            {activeTab === "mijozlar" && <CustomersSection currentUser={currentUser} />}
            {activeTab === "xodimlar" && <EmployeesSection currentUser={currentUser} employees={employees} onRefresh={fetchData} />}
            {activeTab === "hisobot" && <ReportsSection />}
            {activeTab === "tarix" && <HistorySection history={history} />}
            {activeTab === "telegram" && <AuditSection logs={auditLogs} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
        active 
          ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" 
          : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// --- Sections ---

function UsersSection({ currentUser }: { currentUser: User }) {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const fetchUsers = () => fetch("/api/users").then(res => res.json()).then(setUsers);
  useEffect(() => { fetchUsers(); }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      password: formData.get("password"),
      role: formData.get("role"),
      adminName: currentUser.name
    };

    const url = editUser ? `/api/users/${editUser.id}` : "/api/users";
    const method = editUser ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    setShowModal(false);
    setEditUser(null);
    fetchUsers();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button 
          onClick={() => { setEditUser(null); setShowModal(true); }}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all"
        >
          <Plus size={20} /> Yangi Foydalanuvchi
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200">
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Ism</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Parol</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Lavozim</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-neutral-50 transition-all">
                <td className="px-6 py-4 font-bold">{u.name}</td>
                <td className="px-6 py-4 font-mono text-neutral-400">{u.password}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    u.role === 'ega' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {u.role === 'ega' ? 'Ega' : 'Kassir'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => { setEditUser(u); setShowModal(true); }}
                    className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-all"
                  >
                    <Edit3 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title={editUser ? "Tahrirlash" : "Yangi Foydalanuvchi"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Ism" name="name" defaultValue={editUser?.name} required />
            <Input label="Parol" name="password" defaultValue={editUser?.password} required />
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Lavozim</label>
              <select name="role" defaultValue={editUser?.role || "kassir"} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="ega">Ega</option>
                <option value="kassir">Kassir</option>
              </select>
            </div>
            <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 mt-4">Saqlash</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function RoomsSection({ currentUser, rooms, onRefresh }: { currentUser: User, rooms: Room[], onRefresh: () => void }) {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editRoom, setEditRoom] = useState<Room | null>(null);

  const handleRoomSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      room_number: formData.get("room_number"),
      price: Number(formData.get("price")),
      adminName: currentUser.name
    };

    const url = editRoom ? `/api/rooms/${editRoom.id}` : "/api/rooms";
    const method = editRoom ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    setShowRoomModal(false);
    setEditRoom(null);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {currentUser.role === "ega" && (
        <div className="flex justify-end">
          <button 
            onClick={() => { setEditRoom(null); setShowRoomModal(true); }}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-100"
          >
            <Plus size={20} /> Yangi Xona
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {rooms.map(room => (
          <motion.div 
            key={room.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedRoom(room)}
            className={`cursor-pointer p-4 rounded-2xl border-2 transition-all relative overflow-hidden ${
              room.customer_count > 0 
                ? "bg-white border-emerald-500 shadow-lg shadow-emerald-50" 
                : "bg-white border-neutral-100 hover:border-neutral-300"
            }`}
          >
            {room.customer_count > 0 && (
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[8px] font-bold px-2 py-1 rounded-bl-lg uppercase">
                Band
              </div>
            )}
            <h3 className="text-lg font-bold text-neutral-900">{room.room_number}</h3>
            <p className="text-xs text-neutral-400 font-bold mt-1">{formatCurrency(room.price)}</p>
            
            {currentUser.role === "ega" && (
              <button 
                onClick={(e) => { e.stopPropagation(); setEditRoom(room); setShowRoomModal(true); }}
                className="mt-4 text-neutral-300 hover:text-emerald-600 transition-all"
              >
                <Edit3 size={14} />
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {showRoomModal && (
        <Modal title={editRoom ? "Xonani Tahrirlash" : "Yangi Xona"} onClose={() => setShowRoomModal(false)}>
          <form onSubmit={handleRoomSubmit} className="space-y-4">
            <Input label="Xona Raqami" name="room_number" defaultValue={editRoom?.room_number} required />
            <Input label="Narxi (UZS)" name="price" type="number" defaultValue={editRoom?.price} required />
            <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 mt-4">Saqlash</button>
          </form>
        </Modal>
      )}

      {selectedRoom && (
        <RoomDetailsModal 
          room={selectedRoom} 
          currentUser={currentUser} 
          onClose={() => { setSelectedRoom(null); onRefresh(); }} 
        />
      )}
    </div>
  );
}

function RoomDetailsModal({ room, currentUser, onClose }: { room: Room, currentUser: User, onClose: () => void }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const fetchCustomers = () => fetch(`/api/rooms/${room.id}/customers`).then(res => res.json()).then(setCustomers);
  useEffect(() => { fetchCustomers(); }, [room.id]);

  const handleAddCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      room_id: room.id,
      name: formData.get("name"),
      phone: formData.get("phone"),
      arrival_date: formData.get("arrival_date"),
      adminName: currentUser.name
    };

    await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    setShowAddModal(false);
    fetchCustomers();
  };

  return (
    <Modal title={`${room.room_number} - Mijozlar`} onClose={onClose} wide>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customers.map(c => (
            <div 
              key={c.id} 
              onClick={() => setSelectedCustomer(c)}
              className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200 cursor-pointer hover:border-emerald-500 transition-all group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-lg text-neutral-800">{c.name}</h4>
                  <p className="text-neutral-500 text-sm flex items-center gap-2 mt-1">
                    <Phone size={14} /> {c.phone}
                  </p>
                </div>
                <ChevronRight className="text-neutral-300 group-hover:text-emerald-500 transition-all" />
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-200 flex justify-between text-xs font-bold text-neutral-400 uppercase tracking-widest">
                <span>Kelgan: {c.arrival_date}</span>
                <span className="text-emerald-600">{calculateDays(c.arrival_date)} kun</span>
              </div>
            </div>
          ))}
          {customers.length === 0 && (
            <div className="col-span-full py-12 text-center text-neutral-400 border-2 border-dashed border-neutral-200 rounded-3xl">
              Bu xonada hozircha mijoz yo'q
            </div>
          )}
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-100"
        >
          <Plus size={20} /> Yangi Mijoz Qo'shish
        </button>
      </div>

      {showAddModal && (
        <Modal title="Yangi Mijoz" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleAddCustomer} className="space-y-4">
            <Input label="Ism Familiya" name="name" required />
            <Input label="Telefon" name="phone" required />
            <Input label="Kelgan Kuni" name="arrival_date" type="date" defaultValue={new Date().toISOString().split('T')[0]} required />
            <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 mt-4">Saqlash</button>
          </form>
        </Modal>
      )}

      {selectedCustomer && (
        <CustomerDetailsModal 
          customer={selectedCustomer} 
          currentUser={currentUser} 
          onClose={() => { setSelectedCustomer(null); fetchCustomers(); }} 
        />
      )}
    </Modal>
  );
}

function CustomerDetailsModal({ customer, currentUser, onClose }: { customer: Customer, currentUser: User, onClose: () => void }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [kitchenDebt, setKitchenDebt] = useState(customer.kitchen_debt);

  const fetchPayments = () => fetch(`/api/customers/${customer.id}/payments`).then(res => res.json()).then(setPayments);
  useEffect(() => { fetchPayments(); }, [customer.id]);

  const days = calculateDays(customer.arrival_date);
  const totalRoomCost = days * (customer.room_price || 0);
  const roomDebt = totalRoomCost - payments.filter(p => p.type === 'room').reduce((sum, p) => sum + p.amount, 0);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  
  const handleUpdate = async () => {
    await fetch(`/api/customers/${customer.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, kitchen_debt: kitchenDebt, adminName: currentUser.name })
    });
    setIsEditing(false);
  };

  const handlePayment = async (type: "room" | "kitchen", amount: number) => {
    if (amount <= 0) return;
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_id: customer.id,
        amount,
        type,
        date: new Date().toISOString(),
        adminName: currentUser.name
      })
    });
    if (type === 'kitchen') {
      const newDebt = Math.max(0, kitchenDebt - amount);
      setKitchenDebt(newDebt);
      await fetch(`/api/customers/${customer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, kitchen_debt: newDebt, adminName: currentUser.name })
      });
    }
    fetchPayments();
  };

  const handleCheckout = async () => {
    if (roomDebt > 0 || kitchenDebt > 0) {
      alert("Qarzlar to'lanmagan!");
      return;
    }
    await fetch(`/api/customers/${customer.id}/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        departure_date: new Date().toISOString(),
        total_paid: totalPaid,
        adminName: currentUser.name
      })
    });
    onClose();
  };

  return (
    <Modal title={`Mijoz: ${customer.name}`} onClose={onClose} wide scrollable>
      <div className="space-y-8">
        <section className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Asosiy Ma'lumotlar</h3>
            <button 
              onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
              className="text-emerald-600 font-bold text-sm flex items-center gap-2 hover:bg-emerald-50 px-3 py-1 rounded-lg transition-all"
            >
              {isEditing ? <CheckCircle2 size={16} /> : <Edit3 size={16} />}
              {isEditing ? "Saqlash" : "Tahrirlash"}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-[10px] text-neutral-400 font-bold uppercase">Ism Familiya</p>
              {isEditing ? (
                <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500" />
              ) : (
                <p className="font-bold text-lg">{name}</p>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-neutral-400 font-bold uppercase">Telefon</p>
              {isEditing ? (
                <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500" />
              ) : (
                <p className="font-bold text-lg">{phone}</p>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Kelgan Sana" value={customer.arrival_date} icon={<Calendar size={16} />} />
          <StatCard label="Yashagan kun" value={`${days} kun`} icon={<Clock size={16} />} />
          <StatCard label="Xona Narxi" value={formatCurrency(customer.room_price || 0)} icon={<DollarSign size={16} />} />
          <StatCard label="Jami Hisob" value={formatCurrency(totalRoomCost)} icon={<BarChart3 size={16} />} color="text-emerald-600" />
        </section>

        <section>
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">To'lov Tafsilotlari</h3>
          <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-3 font-bold text-neutral-400">Sana</th>
                  <th className="px-6 py-3 font-bold text-neutral-400">Turi</th>
                  <th className="px-6 py-3 font-bold text-neutral-400">Summa</th>
                  <th className="px-6 py-3 font-bold text-neutral-400">Kassir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {payments.map(p => (
                  <tr key={p.id}>
                    <td className="px-6 py-3 text-neutral-500">{new Date(p.date).toLocaleString('uz-UZ')}</td>
                    <td className="px-6 py-3">
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${p.type === 'room' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                        {p.type === 'room' ? 'Xona' : 'Oshxona'}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-bold">{formatCurrency(p.amount)}</td>
                    <td className="px-6 py-3 text-neutral-400">{p.recorded_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Xona To'lovi</h3>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Qarz</p>
                <p className={`text-2xl font-bold ${roomDebt > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{formatCurrency(roomDebt)}</p>
              </div>
              <button 
                onClick={() => {
                  const amount = prompt("To'lov summasini kiriting:", roomDebt.toString());
                  if (amount) handlePayment('room', Number(amount));
                }}
                className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md shadow-emerald-50"
              >
                To'lov Qilish
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Oshxona To'lovi</h3>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Qarz</p>
                <p className={`text-2xl font-bold ${kitchenDebt > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{formatCurrency(kitchenDebt)}</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    const amount = prompt("Qarz summasini kiriting:");
                    if (amount) {
                      const newDebt = kitchenDebt + Number(amount);
                      setKitchenDebt(newDebt);
                      fetch(`/api/customers/${customer.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ name, phone, kitchen_debt: newDebt, adminName: currentUser.name })
                      });
                    }
                  }}
                  className="bg-neutral-100 text-neutral-600 px-4 py-2 rounded-xl font-bold text-sm"
                >
                  Qarz Qo'shish
                </button>
                <button 
                  onClick={() => {
                    const amount = prompt("To'lov summasini kiriting:", kitchenDebt.toString());
                    if (amount) handlePayment('kitchen', Number(amount));
                  }}
                  className="bg-orange-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md shadow-orange-50"
                >
                  To'lash
                </button>
              </div>
            </div>
          </div>
        </section>

        {roomDebt <= 0 && kitchenDebt <= 0 && (
          <button 
            onClick={handleCheckout}
            className="w-full bg-red-600 text-white font-bold py-5 rounded-2xl shadow-xl shadow-red-100 flex items-center justify-center gap-3 hover:bg-red-700 transition-all"
          >
            <LogOut size={24} />
            Mehmonxonani Tark Etish
          </button>
        )}
      </div>
    </Modal>
  );
}

function CustomersSection({ currentUser }: { currentUser: User }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const fetchCustomers = () => fetch("/api/customers").then(res => res.json()).then(setCustomers);
  useEffect(() => { fetchCustomers(); }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200">
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Mijoz</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Xona</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Kelgan Sana</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Telefon</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {customers.map(c => (
              <tr key={c.id} className="hover:bg-neutral-50 transition-all cursor-pointer" onClick={() => setSelectedCustomer(c)}>
                <td className="px-6 py-4 font-bold">{c.name}</td>
                <td className="px-6 py-4">
                  <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-lg font-bold text-xs">{c.room_number}</span>
                </td>
                <td className="px-6 py-4 text-neutral-500">{c.arrival_date}</td>
                <td className="px-6 py-4 text-neutral-500">{c.phone}</td>
                <td className="px-6 py-4 text-right">
                  <ChevronRight size={18} className="inline text-neutral-300" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCustomer && (
        <CustomerDetailsModal 
          customer={selectedCustomer} 
          currentUser={currentUser} 
          onClose={() => { setSelectedCustomer(null); fetchCustomers(); }} 
        />
      )}
    </div>
  );
}

function EmployeesSection({ currentUser, employees, onRefresh }: { currentUser: User, employees: Employee[], onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      start_date: formData.get("start_date"),
      salary: Number(formData.get("salary")),
      status: formData.get("status") || "active",
      adminName: currentUser.name
    };

    const url = editEmployee ? `/api/employees/${editEmployee.id}` : "/api/employees";
    const method = editEmployee ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    setShowModal(false);
    setEditEmployee(null);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button 
          onClick={() => { setEditEmployee(null); setShowModal(true); }}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-100"
        >
          <Plus size={20} /> Yangi Xodim
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map(e => (
          <motion.div 
            key={e.id}
            whileHover={{ y: -4 }}
            onClick={() => { setEditEmployee(e); setShowModal(true); }}
            className={`cursor-pointer p-6 rounded-3xl border-2 transition-all bg-white ${
              e.status === 'resigned' ? 'border-red-100' : 'border-emerald-100'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                e.status === 'resigned' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'
              }`}>
                <UserCircle size={24} />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md ${
                e.status === 'resigned' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
              }`}>
                {e.status === 'resigned' ? 'Ketgan' : 'Ishlamoqda'}
              </span>
            </div>
            <h3 className="font-bold text-lg text-neutral-800">{e.name}</h3>
            <p className="text-neutral-500 text-sm flex items-center gap-2 mt-1">
              <Phone size={14} /> {e.phone}
            </p>
            <div className="mt-6 pt-6 border-t border-neutral-100 flex justify-between items-end">
              <div>
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Oylik Maosh</p>
                <p className="font-bold text-emerald-600">{formatCurrency(e.salary)}</p>
              </div>
              <p className="text-[10px] text-neutral-400 font-bold uppercase">Boshlagan: {e.start_date}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {showModal && (
        <Modal title={editEmployee ? "Xodim Ma'lumotlari" : "Yangi Xodim"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Ism Familiya" name="name" defaultValue={editEmployee?.name} required />
            <Input label="Telefon" name="phone" defaultValue={editEmployee?.phone} required />
            <Input label="Ish boshlagan sana" name="start_date" type="date" defaultValue={editEmployee?.start_date || new Date().toISOString().split('T')[0]} required />
            <Input label="Oylik Maosh (UZS)" name="salary" type="number" defaultValue={editEmployee?.salary} required />
            {editEmployee && (
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Holat</label>
                <select name="status" defaultValue={editEmployee.status} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">
                  <option value="active">Ishlamoqda (Yashil)</option>
                  <option value="resigned">Ishdan ketgan (Qizil)</option>
                </select>
              </div>
            )}
            <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 mt-4">Saqlash</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function ReportsSection() {
  const [reports, setReports] = useState<any[]>([]);
  useEffect(() => { fetch("/api/reports").then(res => res.json()).then(setReports); }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">Jami Daromad</p>
          <p className="text-4xl font-bold text-emerald-600">{formatCurrency(reports.reduce((sum, r) => sum + (r.total_income || 0), 0))}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200">
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Sana</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Xona Daromadi</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Oshxona Daromadi</th>
              <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Jami</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {reports.map((r, i) => (
              <tr key={i} className="hover:bg-neutral-50 transition-all">
                <td className="px-6 py-4 font-bold">{r.day}</td>
                <td className="px-6 py-4 text-neutral-600">{formatCurrency(r.room_income || 0)}</td>
                <td className="px-6 py-4 text-neutral-600">{formatCurrency(r.kitchen_income || 0)}</td>
                <td className="px-6 py-4 font-bold text-emerald-600">{formatCurrency(r.total_income || 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HistorySection({ history }: { history: HistoryItem[] }) {
  return (
    <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-neutral-50 border-b border-neutral-200">
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Mijoz</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Xona</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Kelgan</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Ketgan</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Jami To'lov</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Kassir</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {history.map(h => (
            <tr key={h.id} className="hover:bg-neutral-50 transition-all">
              <td className="px-6 py-4">
                <p className="font-bold">{h.customer_name}</p>
                <p className="text-xs text-neutral-400">{h.phone}</p>
              </td>
              <td className="px-6 py-4 font-bold text-emerald-600">{h.room_number}</td>
              <td className="px-6 py-4 text-neutral-500 text-sm">{h.arrival_date}</td>
              <td className="px-6 py-4 text-neutral-500 text-sm">{new Date(h.departure_date).toLocaleDateString()}</td>
              <td className="px-6 py-4 font-bold">{formatCurrency(h.total_paid)}</td>
              <td className="px-6 py-4 text-neutral-400 text-xs uppercase font-bold">{h.recorded_by}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AuditSection({ logs }: { logs: AuditLog[] }) {
  return (
    <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-neutral-50 border-b border-neutral-200">
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Vaqt</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Foydalanuvchi</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Amal</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Jadval</th>
            <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">ID</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {logs.map(log => (
            <tr key={log.id} className="hover:bg-neutral-50 transition-all text-sm">
              <td className="px-6 py-4 text-neutral-400">{new Date(log.timestamp).toLocaleString()}</td>
              <td className="px-6 py-4 font-bold">{log.user_name}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                  log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-600' : 
                  log.action === 'UPDATE' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                }`}>
                  {log.action}
                </span>
              </td>
              <td className="px-6 py-4 text-neutral-500">{log.table_name}</td>
              <td className="px-6 py-4 font-mono text-neutral-300">#{log.record_id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- UI Components ---

function Modal({ title, children, onClose, wide = false, scrollable = false }: { title: string, children: React.ReactNode, onClose: () => void, wide?: boolean, scrollable?: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-white rounded-[2rem] shadow-2xl flex flex-col ${wide ? 'w-full max-w-4xl' : 'w-full max-w-md'} ${scrollable ? 'max-h-[90vh]' : ''}`}
      >
        <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-neutral-800">{title}</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 p-2 hover:bg-neutral-100 rounded-full transition-all">
            <XCircle size={24} />
          </button>
        </div>
        <div className={`p-8 ${scrollable ? 'overflow-y-auto' : ''}`}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div>
      <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">{label}</label>
      <input 
        {...props}
        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
      />
    </div>
  );
}

function StatCard({ label, value, icon, color = "text-neutral-800" }: { label: string, value: string | number, icon: any, color?: string }) {
  return (
    <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
      <div className="flex items-center gap-2 text-neutral-400 mb-2">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <p className={`text-lg font-bold ${color}`}>{value}</p>
    </div>
  );
}
