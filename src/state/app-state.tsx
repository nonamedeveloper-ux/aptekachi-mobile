import { createContext, useContext, useState, type PropsWithChildren } from 'react';

export type Medicine = {
  id: string;
  name: string;
  category: string;
  color: 'green' | 'blue' | 'yellow' | 'red';
  time: string;
  dose: string;
  status: 'pending' | 'taken' | 'missed';
};

export const initialMedicines: Medicine[] = [{
  id: '1',
  name: 'Paratsetamol 500mg',
  category: 'Og‘riq',
  color: 'green',
  time: '20:00',
  dose: '1 tabletka',
  status: 'pending',
}, {
  id: '2',
  name: 'Amoksitsillin 500mg',
  category: 'Antibiotik',
  color: 'blue',
  time: '09:30',
  dose: '1 kapsula',
  status: 'taken',
}, {
  id: '3',
  name: 'Vitamin D3 1000 IU',
  category: 'Vitamin',
  color: 'yellow',
  time: '14:00',
  dose: '1 tabletka',
  status: 'missed',
}, {
  id: '4',
  name: 'Ibuprofen',
  category: 'Og‘riq',
  color: 'red',
  time: '21:00',
  dose: 'Retsept bo‘yicha',
  status: 'pending',
}];

type Profile = {
  name: string;
  contact: string;
  age: string;
  weight: string;
  height: string;
  gender: string;
};

type Member = {
  id: string;
  name: string;
  relation: string;
};

const emptyProfile: Profile = {
  name: 'Omonjon',
  contact: '',
  age: '',
  weight: '',
  height: '',
  gender: '',
};

const initialMembers = [{
  id: 'self',
  name: 'Siz',
  relation: 'Siz',
}, {
  id: 'mother',
  name: 'Malika',
  relation: 'Ona',
}, {
  id: 'son',
  name: 'Eshmat',
  relation: 'O‘g‘il',
}];

const greeting = [{
  id: 'hello',
  role: 'assistant',
  text: 'Salom! Sizga qanday yordam bera olaman?',
}];

function useAppModel() {
  const [profile, setProfile] = useState(emptyProfile);
  const [medicines, setMedicines] = useState(initialMedicines);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [readNotices, setReadNotices] = useState<string[]>([]);
  const [reminders, setReminders] = useState(true);
  const [messages, setMessages] = useState(greeting);

  const markMedicine = (id: string, status: Medicine['status']) => setMedicines(items => items.map(m => m.id === id ? {
    ...m,
    status,
  } : m));

  const reset = () => {
    setProfile(emptyProfile);
    setMedicines(initialMedicines);
    setMembers(initialMembers);
    setReadNotices([]);
    setMessages(greeting);
    setReminders(true);
  };

  return {
    profile,
    setProfile,
    medicines,
    setMedicines,
    markMedicine,
    members,
    setMembers,
    readNotices,
    setReadNotices,
    reminders,
    setReminders,
    messages,
    setMessages,
    reset,
  };
}

const AppContext = createContext<ReturnType<typeof useAppModel> | null>(null);

export function AppProvider(
  {
    children,
  }: PropsWithChildren,
) {
  const model = useAppModel();

  return (
    <AppContext.Provider value={model}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppContext);

  if (!value)
    throw new Error('AppProvider is required');

  return value;
}
