export interface Building {
  id: string;
  name: string;
  address?: string | null;
}

export interface Room {
  id: string;
  roomNo: string;
  baseRent: string;
  status: 'VACANT' | 'RENTED' | 'MAINTENANCE';
  building?: Building;
}

export interface Bill {
  id: string;
  type: 'RENT' | 'DEPOSIT' | 'UTILITY' | 'LATE_FEE';
  periodStart: string | null;
  periodEnd: string | null;
  amount: string;
  dueDate: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'PARTIAL' | 'VOID';
}

export interface Lease {
  id: string;
  startDate: string;
  endDate: string;
  monthlyRent: string;
  deposit: string;
  status: 'PENDING_SIGN' | 'ACTIVE' | 'ENDED' | 'TERMINATED';
  signedAt?: string | null;
  room?: Room & { building?: Building };
  tenant?: { id: string; name: string; phone: string };
  bills?: Bill[];
}
