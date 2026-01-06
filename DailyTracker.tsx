import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Calendar, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DailySummary } from "@/components/DailySummary";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionList } from "@/components/TransactionList";
import { WorkSchedule } from "@/components/WorkSchedule";
import { MealTimeManager } from "@/components/MealTimeManager";
import { getDataForDate, saveDataForDate, downloadCSV, Transaction, WorkTask } from "@/lib/storage";
import { toast } from "sonner";

const Index = () => {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [workTasks, setWorkTasks] = useState<WorkTask[]>([]);

  // Load data when date changes
  useEffect(() => {
    const data = getDataForDate(selectedDate);
    setTransactions(data.transactions);
    setWorkTasks(data.workTasks);
  }, [selectedDate]);

  const handleAddTransaction = (transaction: Omit<Transaction, 'id' | 'time'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      time: new Date().toISOString(),
    };

    const updatedTransactions = [...transactions, newTransaction];
    setTransactions(updatedTransactions);
    saveDataForDate({
      date: selectedDate,
      transactions: updatedTransactions,
      workTasks,
    });
  };

  const handleAddWorkTask = (task: Omit<WorkTask, 'id'>) => {
    const newTask: WorkTask = {
      ...task,
      id: Date.now().toString(),
    };

    const updatedTasks = [...workTasks, newTask];
    setWorkTasks(updatedTasks);
    saveDataForDate({
      date: selectedDate,
      transactions,
      workTasks: updatedTasks,
    });
  };

  const handleDeleteWorkTask = (id: string) => {
    const updatedTasks = workTasks.filter(t => t.id !== id);
    setWorkTasks(updatedTasks);
    saveDataForDate({
      date: selectedDate,
      transactions,
      workTasks: updatedTasks,
    });
  };

  const handleExport = () => {
    downloadCSV(selectedDate);
    toast.success('Data exported successfully');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">Daily Tracker</h1>
              <p className="text-muted-foreground mt-1">Manage your money, schedule & meals</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-background">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm font-medium"
                />
              </div>
              <Button onClick={handleExport} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Daily Summary */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">Financial Summary</h2>
            <DailySummary transactions={transactions} />
          </section>

          {/* Money Tracking */}
          <section className="grid lg:grid-cols-2 gap-6">
            <TransactionForm onAdd={handleAddTransaction} />
            <TransactionList transactions={transactions} />
          </section>

          {/* Work Schedule */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">Today's Schedule</h2>
            <WorkSchedule
              tasks={workTasks}
              onAdd={handleAddWorkTask}
              onDelete={handleDeleteWorkTask}
            />
          </section>

          {/* Meal Times */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">Meal Reminders</h2>
            <MealTimeManager />
          </section>
        </div>
      </main>
    </div>
  );
};

export default Index;
