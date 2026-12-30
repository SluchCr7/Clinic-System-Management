export type DashboardReportPeriod =
  | "today"
  | "week"
  | "month"
  | "year"
  | "custom";

export interface DashboardReportQuery {
  period?: DashboardReportPeriod;
  startDate?: string;
  endDate?: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface DashboardOverview {
  overview: {
    totalPatients: number;
    activePatients: number;
    inactivePatients: number;
    totalDoctors: number;
    activeDoctors: number;
    inactiveDoctors: number;
    totalAppointments: number;
    todayAppointments: number;
    completedVisits: number;
  };
  appointments: {
    scheduled: number;
    confirmed: number;
    checkedIn?: number;
    inProgress?: number;
    completed: number;
    cancelled: number;
    noShow: number;
    today: {
      scheduled: number;
      confirmed: number;
      checkedIn?: number;
      inProgress?: number;
      completed: number;
      cancelled: number;
      noShow: number;
    };
  };
  financial: {
    totalInvoiced: number;
    totalCollected: number;
    totalOutstanding: number;
    todayRevenue: number;
    invoices: {
      unpaid: number;
      partiallyPaid: number;
      paid: number;
      cancelled: number;
    };
  };
  labOrders: {
    pending: number;
    processing: number;
    completed: number;
    cancelled: number;
  };
}

export interface RevenueReport {
  period: string;
  range: DateRange;
  totalRevenue: number;
  totalInvoiced: number;
  totalOutstanding: number;
  dailyRevenue: Array<{ date: string; revenue: number }>;
}

export interface AppointmentsReport {
  period: string;
  range: DateRange;
  totalAppointments: number;
  byStatus: Record<string, number>;
  dailyAppointments: Array<{
    date: string;
    total: number;
    scheduled: number;
    confirmed: number;
    checkedIn: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    noShow: number;
  }>;
}

export interface PatientsReport {
  period: string;
  range: DateRange;
  current: {
    totalPatients: number;
    activePatients: number;
    inactivePatients: number;
  };
  periodStats: {
    newPatients: number;
  };
  patientsByGender: Record<string, number>;
  patientsByAgeGroup: Record<string, number>;
  dailyNewPatients: Array<{ date: string; count: number }>;
}

export interface DoctorPerformance {
  doctorId: string;
  doctorName: string;
  specialization: string;
  appointmentCount: number;
  visitCount: number;
  revenueGenerated: number;
}

export interface DoctorsReport {
  period: string;
  range: DateRange;
  current: {
    totalDoctors: number;
    activeDoctors: number;
    inactiveDoctors: number;
    averageExperience: number;
    averageConsultationFee: number;
    minimumConsultationFee: number;
    maximumConsultationFee: number;
  };
  periodStats: {
    newDoctors: number;
    specializations: Array<{ specialization: string; count: number }>;
    experience: Array<{ range: string; count: number }>;
  };
  doctorPerformance: DoctorPerformance[];
  dailyNewDoctors: Array<{ date: string; count: number }>;
}

export interface LabOrdersReport {
  period: string;
  range: DateRange;
  totalOrders: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  topTests: Array<{ name: string; count: number }>;
  dailyOrders: Array<{
    date: string;
    total: number;
    ordered: number;
    completed: number;
    cancelled: number;
  }>;
}

export interface PaymentsReport {
  period: string;
  range: DateRange;
  payments: {
    totalCollected: number;
    grossCollected: number;
    totalReversed: number;
    paymentCount: number;
    reversalCount: number;
    averagePayment: number;
    minimumPayment: number | null;
    maximumPayment: number | null;
  };
  invoices: {
    invoiceCount: number;
    totalInvoiced: number;
    totalOutstanding: number;
  };
  byMethod: Record<string, number>;
  byMethodBreakdown: Array<{
    method: string | null;
    amount: number;
    count: number;
  }>;
  dailyPayments: Array<{
    date: string;
    amount: number;
    grossAmount: number;
    reversedAmount: number;
    count: number;
    reversalCount: number;
  }>;
}

export interface MedicalServicesReport {
  period: string;
  range: DateRange;
  summary: {
    totalServices: number;
    totalOperations: number;
    totalRevenue: number;
    averageServicePrice: number;
  };
  services: Array<{
    serviceId: string;
    serviceName: string;
    serviceCode: string;
    quantity: number;
    operations: number;
    revenue: number;
  }>;
  categories: Array<{
    category: string;
    quantity: number;
    revenue: number;
  }>;
  dailyServices: Array<{
    date: string;
    quantity: number;
    operations: number;
    revenue: number;
  }>;
}
